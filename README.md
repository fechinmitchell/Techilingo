# Techilingo

A Duolingo-style app for practising software engineering interviews: behavioural
stories, technical questions and coding patterns, with streaks, XP, spaced
repetition and a study plan that counts down to your interview date.

This is the **test version**: no database and no AI key yet.

- Questions come from a static bank of 105 questions in `backend/src/data/`, including the Top 30 coding problems in `problems.js`.
- Open answers get **rule-based feedback**: STAR structure, length, filler words,
  hedging and key points covered. A Claude-powered review will replace it later
  and return the same shape.
- Your progress (XP, streak, spaced repetition, answer history) is saved in your
  browser's localStorage. Use **Settings → Export / Import** to back it up or
  move it between phone and laptop until the database is added.

## What's in it

| Area | Status |
| --- | --- |
| Login (single user, email + password from env vars) | ✅ |
| 1. Behavioural: type or speak, STAR feedback, rewrite in STAR, interviewer follow-ups | ✅ (rule-based) |
| 2. Technical: single/multiple choice + typed/spoken answers incl. AI & LLMs | ✅ |
| 3. Coding: choice, reorder lines, fill in the blank, explain approach & complexity | ✅ |
| Coding menu: easy → hard path, Top 30 common FAANG problems (tap code chips into the solution, with a pattern explainer), Easy / Medium / Hard | ✅ |
| Top 30: worked example for each problem, Learning mode (approach, code comments, gap hints, clarifying questions) and Test mode with Easy / Medium / Hard blanks, Try again | ✅ |
| Delivery feedback: filler words, answer length/timer, words per minute, 4 scores | ✅ |
| Spaced repetition (wrong answers come back), weak topic tracking | ✅ |
| Progress history: compare today's answer with previous attempts | ✅ |
| Streak, XP, levels, daily goal | ✅ |
| Study plan from interview date + minutes per day | ✅ |
| Installable PWA | ✅ |
| PostgreSQL, Claude feedback, sections 4–7, reminders | Later phases |

## Project layout

```
backend/            Express API (Render)
  src/index.js        app + routes
  src/auth.js         single-user login, JWT
  src/routes/         auth, questions, feedback
  src/services/       feedback.js (rule-based reviewer)
  src/data/           question bank (behavioural, technical, coding)
  src/scripts/        checkQuestions.js
frontend/           Vite + React PWA (Vercel)
  src/pages/          Home, Lesson, Plan, Progress, Settings, Login
  src/components/     question types, feedback card, server wake screen
  src/lib/            store (localStorage), srs, plan, grading, speech
  public/             manifest, service worker, icons
render.yaml         Render blueprint for the backend
```

## Run it locally

Needs Node 20 or newer.

```bash
npm run install:all

# Backend
cp backend/.env.example backend/.env    # then edit APP_EMAIL / APP_PASSWORD / JWT_SECRET
npm run dev:backend                     # http://localhost:4000

# Frontend (second terminal)
cp frontend/.env.example frontend/.env
npm run dev:frontend                    # http://localhost:5173
```

Log in with the `APP_EMAIL` and `APP_PASSWORD` you put in `backend/.env`.

Check the question bank after editing it:

```bash
npm run check:questions   # ids, answers, gaps
npm run check:problems    # fills each Top 30 skeleton with its answers and runs sample inputs
```

## Deploy (free plans)

Do the backend first, because the frontend needs its URL.

### 1. Backend on Render

1. Go to [dashboard.render.com](https://dashboard.render.com) → **New → Blueprint**, connect GitHub and pick this repo. Render reads `render.yaml`.
2. When asked, fill in:
   - `APP_EMAIL`: the email you'll log in with
   - `APP_PASSWORD`: a strong password
   - `FRONTEND_ORIGIN`: put `http://localhost:5173` for now; you'll update it in step 3
   - `JWT_SECRET` is generated for you.
3. Click **Apply**. When it's live, open `https://<your-service>.onrender.com/api/health`. You should see `{"ok":true,...}`.

> Prefer not to use a Blueprint? **New → Web Service**, root directory `backend`, build `npm ci`, start `npm start`, plan **Free**, and add the same environment variables.

The free plan sleeps after about 15 minutes idle. The app shows a "Waking up the server…" screen while it starts again (up to about a minute).

### 2. Frontend on Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import this repo.
2. Leave **Root Directory** as `./`. The root `vercel.json` builds the `frontend` folder. (Setting it to `frontend` also works.)
3. Add the environment variable `VITE_API_URL` = `https://<your-service>.onrender.com` (no trailing slash).
4. Deploy. You'll get a URL like `https://techilingo.vercel.app`.

### 3. Connect them

Back in Render → your service → **Environment**, set `FRONTEND_ORIGIN` to your Vercel URL (for example `https://techilingo.vercel.app`). You can list several, separated by commas. Render redeploys automatically.

Both services now redeploy on every push to `main`.

### 4. Install on your phone

Open the Vercel URL on your phone and log in.
- **iPhone (Safari):** Share → Add to Home Screen.
- **Android (Chrome):** ⋮ → Install app.

Speech input uses the browser's built-in Web Speech API (Chrome, Edge, Safari). It's free and needs no key.

## Environment variables

| Where | Name | Purpose |
| --- | --- | --- |
| Render | `APP_EMAIL` | Your login email |
| Render | `APP_PASSWORD` | Your login password |
| Render | `JWT_SECRET` | Signs login tokens (auto-generated by the blueprint) |
| Render | `FRONTEND_ORIGIN` | Your Vercel URL(s), comma-separated, for CORS |
| Vercel | `VITE_API_URL` | Your Render URL |

Secrets live only in these dashboards and your local `.env` files, which git ignores.

## Next phases

1. **Database:** Neon free Postgres (Render's free Postgres expires after 30 days). `schema.sql` + `migrate.js`, and progress syncs across devices.
2. **AI feedback:** Claude Haiku via your own API key, with results cached and usage/cost tracked, plus a one-off script to grow the question bank to a few hundred.
3. System design, mock interview mode, story bank, role and company prep, reminders.
