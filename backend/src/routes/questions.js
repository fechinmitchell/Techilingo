const express = require('express');
const { allQuestions, SECTIONS } = require('../data/questions');

const router = express.Router();

// The bank is small (static file), so the client downloads it once and caches it.
router.get('/', (_req, res) => {
  res.json({ sections: SECTIONS, questions: allQuestions });
});

module.exports = router;
