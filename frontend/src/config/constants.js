export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export const XP = {
  correct: 10,
  wrongButFinished: 2,
  lessonBonus: 5,
  followUp: 5,
};

export const DEFAULT_SETTINGS = {
  dailyGoalXp: 50,
  minutesPerDay: 20,
  interviewDate: null, // 'YYYY-MM-DD'
  testLevel: 'medium', // blanks in Test mode: 'easy' | 'medium' | 'hard'
  codingMode: 'learn', // 'learn' (hints, comments, approach) or 'test' (interview conditions)
};

// Spaced repetition: Leitner boxes. Index = box, value = days until next review.
// Box 0 means "got it wrong": comes back in 10 minutes.
export const BOX_INTERVAL_DAYS = [10 / (24 * 60), 1, 3, 7, 14, 30, 60];

// Open answers count as "correct" for spaced repetition at or above this score.
export const OPEN_PASS_SCORE = 75;
export const OPEN_OK_SCORE = 55;

export const LESSON_SIZE = { behavioural: 2, technical: 5, coding: 5, review: 6, faang: 3 };
export const LESSON_MINUTES = { behavioural: 8, technical: 6, coding: 6, review: 6 };

export const SECTION_COLORS = {
  behavioural: '#ce82ff',
  technical: '#1cb0f6',
  coding: '#ff9600',
  review: '#58cc02',
};
