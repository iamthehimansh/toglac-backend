const express = require('express');
const router = express.Router();

const rules = {
  version: 1,
  rules: [
    'Be respectful to others.',
    'No cheating or exploiting.',
    'Follow community guidelines.',
    'Have fun!'
  ],
};

const faq = [
  { q: 'What is Toglac?', a: 'A platform with leaderboard and profiles.' },
  { q: 'How do I unlock my profile?', a: 'Complete a Stripe test payment; webhook unlocks it.' },
  { q: 'Is the API publicly accessible?', a: 'Yes, CORS is open for all origins.' }
];

router.get('/rules', (_req, res) => res.json(rules));
router.get('/faq', (_req, res) => res.json({ items: faq }));

module.exports = { infoRouter: router };
