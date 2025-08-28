const express = require('express');
const router = express.Router();

// Dummy data
const leaderboard = [
  { rank: 1, username: 'alice', score: 1500 },
  { rank: 2, username: 'bob', score: 1200 },
  { rank: 3, username: 'charlie', score: 900 },
];

router.get('/', (_req, res) => {
  res.json({ data: leaderboard, updatedAt: new Date().toISOString() });
});

module.exports = { leaderboardRouter: router };
