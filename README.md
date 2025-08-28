# Toglac Backend

Node/Express API with Stripe webhook and MongoDB.

## Endpoints

- POST `/stripe/webhook`: verifies Stripe signature and acknowledges success (unlocks profile).
- GET `/leaderboard`: dummy JSON.
- GET `/rules`: static rules JSON.
- GET `/faq`: static FAQ JSON.
- GET `/health`: healthcheck.

## Environment Variables

- `PORT` (optional; Render provides one)
- `MONGODB_URI` (MongoDB Atlas connection string)
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

## Local Dev

1. Copy `.env.example` to `.env` and fill values.
2. Install deps and start dev server.

## Deploy to Render

1. Create a new Web Service on Render, connect this repo.
2. Build command: `npm install`
3. Start command: `npm start`
4. Add Environment Variables listed above.
5. After deploy, add a Stripe webhook endpoint pointing to `https://your-render.onrender.com/stripe/webhook` with events:
   - `checkout.session.completed`
   - `payment_intent.succeeded`

## CORS

Configured to allow `*` so any frontend domain can call the API_BASE_URL.
