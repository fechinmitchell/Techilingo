const express = require('express');
const { questionById } = require('../data/questions');
const { reviewAnswer } = require('../services/feedback');

const router = express.Router();

// POST /api/feedback
// body: { questionId, answer, durationSec?, followUp? }
// Today this uses rule-based scoring. A later phase swaps reviewAnswer for a
// Claude Haiku call behind the same response shape.
router.post('/', (req, res) => {
  const { questionId, answer, durationSec, followUp } = req.body || {};
  const question = questionById(questionId);
  if (!question) return res.status(404).json({ error: 'Unknown question' });
  if (typeof answer !== 'string' || !answer.trim()) {
    return res.status(400).json({ error: 'Answer is empty' });
  }
  const result = reviewAnswer({
    question,
    answer: answer.slice(0, 8000),
    durationSec: Number(durationSec) || null,
    followUp: typeof followUp === 'string' ? followUp : null,
  });
  return res.json(result);
});

module.exports = router;
