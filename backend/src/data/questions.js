// Static seed question bank. A later phase moves this into PostgreSQL and
// tops it up with AI-generated questions once at setup.
const behavioural = require('./behavioural');
const technical = require('./technical');
const coding = require('./coding');

const SECTIONS = [
  { id: 'behavioural', title: 'Behavioural', emoji: '🗣️', description: 'Tell your stories with STAR, then handle the follow-ups.' },
  { id: 'technical', title: 'Technical', emoji: '🧠', description: 'Web, databases, testing, DevOps, security and AI/LLMs.' },
  { id: 'coding', title: 'Coding', emoji: '💻', description: 'Patterns and complexity, from easy to hard. No editor needed.' },
];

const allQuestions = [...behavioural, ...technical, ...coding];
const byId = new Map(allQuestions.map((q) => [q.id, q]));

function questionById(id) {
  return byId.get(id) || null;
}

module.exports = { SECTIONS, allQuestions, questionById };
