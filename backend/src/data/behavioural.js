// Section 1: personal / behavioural questions. All open answers (typed or spoken),
// reviewed for STAR structure, length, filler words and hedging.

const STAR_TIP = 'Use STAR: Situation (1–2 sentences), Task (your responsibility), Action (what YOU did and why, the longest part), Result (a number if possible, plus what you learned).';

const q = (id, topic, difficulty, prompt, followUps, extra = {}) => ({
  id: `b-${id}`,
  section: 'behavioural',
  topic,
  difficulty,
  format: 'open',
  prompt,
  followUps,
  modelAnswer: extra.modelAnswer || STAR_TIP,
  tip: extra.tip || null,
});

module.exports = [
  q('intro', 'motivation', 1, 'Tell me about yourself.', [
    'What made you move into software engineering?',
    'What are you looking for in your next role?',
  ], {
    tip: 'Not a full life story. Present (current role and one achievement), past (how you got here), future (why this role).',
    modelAnswer: 'Present → Past → Future in about 90 seconds: what you do now and one concrete win, the path that led you here, and why this role is the logical next step.',
  }),
  q('why-company', 'motivation', 1, 'Why do you want to work here?', [
    'What do you know about our product?',
    'What would you want to achieve in your first six months?',
  ], {
    tip: 'Connect something specific about the company (product, mission, engineering culture) to your own experience and goals.',
    modelAnswer: 'Name one specific thing about the company, link it to something you have done, and say what you want to learn or contribute there.',
  }),
  q('proud-project', 'impact', 1, 'Tell me about a project you are most proud of.', [
    'What was the hardest technical decision on that project?',
    'What would you change if you built it again today?',
  ]),
  q('conflict-teammate', 'conflict', 2, 'Tell me about a time you disagreed with a teammate. How did you handle it?', [
    'Looking back, was your position the right one?',
    'How is your relationship with that person now?',
  ]),
  q('failure', 'failure', 2, 'Tell me about a time you failed or made a significant mistake.', [
    'What did you change in how you work after that?',
    'How did you tell your manager or team about it?',
  ]),
  q('tight-deadline', 'delivery', 2, 'Describe a time you had to deliver under a very tight deadline.', [
    'What did you decide to cut or simplify, and why?',
    'Would you make the same trade-offs again?',
  ]),
  q('lead-without-authority', 'leadership', 2, 'Tell me about a time you led something without having formal authority.', [
    'How did you get people to buy in?',
    'What would you do if someone refused to follow your plan?',
  ]),
  q('hard-bug', 'technical-challenge', 2, 'Tell me about the hardest bug you have ever tracked down.', [
    'How did you narrow down the cause?',
    'What did you put in place so it would not happen again?',
  ]),
  q('feedback-received', 'growth', 1, 'Tell me about a time you received critical feedback.', [
    'Did you agree with the feedback at the time?',
    'How do you ask for feedback now?',
  ]),
  q('disagree-manager', 'conflict', 3, 'Tell me about a time you disagreed with your manager or a senior stakeholder.', [
    'What would you have done if they had not changed their mind?',
    'How did you make sure the relationship stayed good?',
  ]),
  q('ambiguity', 'ownership', 2, 'Tell me about a time you had to work on something with very unclear requirements.', [
    'How did you decide what to build first?',
    'How did you know when you were done?',
  ]),
  q('helped-colleague', 'teamwork', 1, 'Tell me about a time you helped a colleague who was struggling.', [
    'How did you balance that with your own work?',
    'What did they do differently afterwards?',
  ]),
  q('improved-process', 'impact', 2, 'Tell me about a time you improved a process or tool for your team.', [
    'How did you measure the improvement?',
    'Did anyone resist the change?',
  ]),
  q('prioritise', 'delivery', 2, 'Tell me about a time you had too many things to do. How did you prioritise?', [
    'What did you say no to?',
    'How did you communicate that to the people affected?',
  ]),
  q('learn-fast', 'growth', 1, 'Tell me about a time you had to learn a new technology quickly.', [
    'What resources did you use?',
    'How did you know you understood it well enough to ship?',
  ]),
  q('ownership-beyond', 'ownership', 2, 'Tell me about a time you went beyond your job description.', [
    'Why did you decide it was worth your time?',
    'What was the impact on the team?',
  ]),
  q('technical-tradeoff', 'technical-challenge', 3, 'Tell me about a significant technical trade-off you made and how you decided.', [
    'What data did you use to make the decision?',
    'Did the trade-off turn out to be the right one?',
  ]),
  q('mentoring', 'leadership', 2, 'Tell me about a time you mentored or taught someone.', [
    'How did you adapt to how they learn?',
    'How did you know it was working?',
  ]),
  q('customer-focus', 'impact', 2, 'Tell me about a time you focused on the user or customer to make a decision.', [
    'How did you find out what the user actually needed?',
    'What did you have to give up to do that?',
  ]),
  q('weakness', 'growth', 1, 'What is your biggest weakness?', [
    'What are you doing to improve on it?',
    'Can you give an example where it caused a problem?',
  ], {
    tip: 'Pick a real but non-fatal weakness, give a concrete example, then what you are doing about it and evidence it is improving.',
    modelAnswer: 'A real weakness → a short example of it hurting → the specific habit you adopted → evidence that it is getting better.',
  }),
  q('questions-for-us', 'motivation', 1, 'Do you have any questions for us? (Practise asking two good questions.)', [
    'Anything else you would like to know about the team?',
  ], {
    tip: 'Ask about the team’s biggest challenge this year, how success is measured in the first 90 days, or how engineering decisions get made.',
    modelAnswer: 'Good questions show you are thinking about doing the job well: "What does success look like in the first 90 days?", "What is the biggest technical challenge the team faces this year?"',
  }),
];
