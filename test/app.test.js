const request = require('supertest');
jest.mock('stripe');

const stripeMock = () => {
  return {
    webhooks: {
      constructEvent: (body, sig, secret) => {
        if (!secret) throw new Error('no secret');
        return { type: 'payment_intent.succeeded', data: { object: { metadata: { profileId: 'p1' } } } };
      },
    },
  };
};

require('stripe').mockImplementation(stripeMock);

process.env.STRIPE_SECRET_KEY = 'sk_test_mock';
process.env.STRIPE_WEBHOOK_SECRET = 'whsec_mock';

const { app } = require('../src/server');

describe('API endpoints', () => {
  it('GET /health ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('GET /leaderboard returns data', async () => {
    const res = await request(app).get('/leaderboard');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  it('GET /rules returns rules', async () => {
    const res = await request(app).get('/rules');
    expect(res.status).toBe(200);
    expect(res.body.rules.length).toBeGreaterThan(0);
  });

  it('GET /faq returns items', async () => {
    const res = await request(app).get('/faq');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.items)).toBe(true);
  });

  it('POST /stripe/webhook acknowledges success', async () => {
    const res = await request(app)
      .post('/stripe/webhook')
      .set('stripe-signature', 't')
      .set('Content-Type', 'application/json')
      .send('{}');
    expect(res.status).toBe(200);
    expect(res.body.unlocked).toBe(true);
  });
});
