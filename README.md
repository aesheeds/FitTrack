# 💪 FitTrack

A fully client-side workout tracker built with React and Vite. No backend, no login — everything lives in your browser's localStorage.

---

## Features

- **Workout Plans** — Create reusable training templates with exercises, sets, reps, weight, and notes. Assign plans to specific days of the week.
- **Active Workout Session** — Start any plan from the Dashboard and work through exercises one by one. Each exercise type has its own live tracker:
  - **Reps** — tap-to-count rep counter with set tracking
  - **Cardio** — live stopwatch with optional target duration and progress bar
  - **Timed** — countdown timer (e.g. 30s plank) that auto-completes, or open-ended count-up
- **Workout Log** — Record completed, in-progress, or skipped sessions. Filter by status and category.
- **Stats** — Summary cards (streak, completion rate, total time) plus a weekly bar chart and category breakdown.
- **Dashboard** — See today's assigned plan(s), quick stats, and recent activity at a glance.
- **Dark / Light theme** — Smooth toggle with no flash on load.
- **Fully offline** — No network requests. All data persists in localStorage.

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or later
- npm (comes with Node)

### Install & Run

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Other Commands

```bash
npm run build    # Production build → dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

---

## How to Use

### 1 — Create a Workout Plan
Go to **Workout Plans** → **+ New Plan**.  
Give it a name, pick a day (optional), a category, and add exercises. Each exercise can be:
- **Reps** — sets × reps, optional weight
- **Cardio** — optional target duration in minutes
- **Timed** — target duration in seconds (e.g. 30 for a plank)

### 2 — Start a Workout
Go to **Dashboard**. If today matches a plan's assigned day, it appears under *Today's Workout*. Click **▶ Start Workout** to open the live session.

Work through each exercise using the tracker, then click **🏁 Finish Workout**. A log entry is automatically created with the elapsed time and *Completed* status.

### 3 — Browse Your Log
Go to **Workout Log** to see all sessions. Filter by status (Completed / In Progress / Skipped) or category. Add manual entries with **+ Log Workout**.

### 4 — Check Your Stats
Go to **Stats** for your day streak, total time, completion rate, a weekly activity chart, and a category breakdown.

---

## Project Structure

```
src/
├── App.jsx                  # App shell, page routing, session state
├── App.css                  # Layout (sidebar offset, page centering)
├── index.css                # Global design system (theme vars, buttons, cards, modals)
├── main.jsx
│
├── context/
│   └── AppContext.jsx        # Global state — plans & logs CRUD, wired to localStorage
│
├── hooks/
│   ├── useLocalStorage.js    # Persistent state hook
│   └── useTheme.js           # Dark/light toggle (flash-free init)
│
├── utils/
│   ├── constants.js          # CATEGORIES, EXERCISE_TYPES, DAYS_OF_WEEK, LOG_STATUSES
│   └── helpers.js            # generateId, formatDate, formatDuration, getTodayISO, calcStreak
│
├── components/
│   ├── Sidebar.jsx / .css         # Fixed sidebar nav + theme switch
│   ├── PlanCard.jsx / .css        # Plan summary card
│   ├── PlanModal.jsx / .css       # Create/edit plan modal with exercise builder
│   ├── LogCard.jsx / .css         # Log entry card (readOnly prop for Dashboard)
│   ├── LogModal.jsx / .css        # Create/edit log modal
│   ├── WorkoutSession.jsx / .css  # Full-screen active workout session
│   └── ConfirmDialog.jsx          # Reusable delete confirmation modal
│
└── pages/
    ├── Dashboard.jsx        # Today's plans, quick stats, recent activity
    ├── Plans.jsx / .css     # Workout plans CRUD with category filter
    ├── Log.jsx / .css       # Workout log with dual filters
    └── Stats.jsx / .css     # Summary cards + weekly chart + category breakdown
```

---

## Data Model

All data is stored in `localStorage` under two keys:

| Key | Type | Description |
|---|---|---|
| `ft_plans` | `WorkoutPlan[]` | Saved workout plans |
| `ft_logs` | `WorkoutLog[]` | Workout log entries |
| `ft_theme` | `"dark" \| "light"` | Theme preference |

### WorkoutPlan

```js
{
  id: string,
  name: string,           // "Push Day"
  day: string | null,     // "Monday"–"Sunday" or null for any day
  category: string,       // "Strength" | "Cardio" | "HIIT" | "Flexibility" | "Sports" | "Other"
  exercises: Exercise[],
  createdAt: string,      // YYYY-MM-DD (local timezone)
}
```

### Exercise

```js
{
  id: string,
  name: string,
  type: "reps" | "cardio" | "timed",
  sets: number,     // reps only
  reps: number,     // reps only
  weight: string,   // reps only, optional (e.g. "135 lbs")
  duration: number, // cardio = target minutes (0 = open), timed = target seconds
  notes: string,    // optional form cues, rest time, etc.
}
```

### WorkoutLog

```js
{
  id: string,
  planId: string | null,   // null = ad-hoc
  planName: string | null, // stored so display survives plan deletion
  date: string,            // YYYY-MM-DD (local timezone)
  status: "Completed" | "In Progress" | "Skipped",
  category: string,
  duration: number | null, // minutes
  notes: string,
}
```

---

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 19 | UI framework |
| Vite | 8 | Build tool / dev server |
| Plain CSS | — | Styling (CSS custom properties, no framework) |
| localStorage | — | Data persistence (no backend) |

---

## Design Notes

- All modals use `createPortal` → `document.body` to avoid stacking context issues
- Date strings are always stored as `YYYY-MM-DD` in the **local** timezone (never UTC) to prevent off-by-one day bugs
- Streak calculation deduplicates dates and parses them at noon (`T12:00:00`) to survive DST transitions
- The `box-shadow: inset` technique is used for log card status strips — it respects `border-radius` natively with no overflow clipping needed
- Theme transitions only fire during the switch (via a `.theme-transitioning` class) so normal hover states don't animate on every interaction
