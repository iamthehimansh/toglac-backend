require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || '');

const { connectMongo, Profile } = require('./services/db');
const { leaderboardRouter } = require('./routes/leaderboard');
const { infoRouter } = require('./routes/info');

const app = express();

app.use(cors({ origin: '*' }));
app.options('*', cors());


app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/stripe/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return res.status(500).send('Missing STRIPE_WEBHOOK_SECRET');
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
  } catch (err) {
    console.error('Stripe webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  
  try {
    if (event.type === 'checkout.session.completed' || event.type === 'payment_intent.succeeded') {
      
      let profileId = null;

      if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        customerEmail = session.customer_details?.email || session.customer_email || null;
        profileId = session.metadata?.profileId || null;
      } else if (event.type === 'payment_intent.succeeded') {
        const pi = event.data.object;
        customerEmail = pi.charges?.data?.[0]?.billing_details?.email || null;
        profileId = pi.metadata?.profileId || null;
      }

      console.log('Unlock profile for', { profileId, customerEmail });

      (async () => {
        try {
          if (mongoose.connection.readyState === 1 && (profileId || customerEmail)) {
            await Profile.updateOne(
              profileId ? { profileId } : { email: customerEmail },
              { $set: { unlocked: true, email: customerEmail || undefined, profileId: profileId || undefined } },
              { upsert: true }
            );
          }
        } catch (dbErr) {
          console.error('Failed to persist profile unlock:', dbErr.message);
        }
      })();

      return res.json({ success: true, unlocked: true, profileId, email: customerEmail });
    }

    res.json({ received: true, type: event.type });
  } catch (err) {
    console.error('Error handling Stripe webhook:', err);
  res.status(500).send('Webhook handler error');
  }
});

app.use(express.json());


app.use('/leaderboard', leaderboardRouter);
app.use('/', infoRouter); // provides /rules and /faq


const PORT = process.env.PORT || 3000;

async function start() {
  await connectMongo(process.env.MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`API listening on port ${PORT}`);
  });
}

if (require.main === module) {
  start().catch((e) => {
    console.error('Failed to start server', e);
    process.exit(1);
  });
}

module.exports = { app };
