# FitTrack — Build Session Notes

**Project:** FitTrack — React Exercise Tracker App  
**Stack:** Vite + React, plain CSS, localStorage persistence  
**Last updated:** 2026-04-29

---

## Project Overview

A fully client-side workout tracker with:

- Add, Edit, Delete workout plans and logs
- LocalStorage persistence (no backend)
- Dark/light purple theme with smooth toggle
- Filter workouts by category or status
- Dashboard with today's plan, quick stats, and recent activity
- Simple stats summary with weekly bar chart and category breakdown
- Custom workout day plans with per-exercise configuration
- Active workout session flow with per-type trackers:
  - **Reps-based** → tap-to-increment rep counter + set tracker
  - **Cardio** → live stopwatch (optional target duration + progress bar)
  - **Timed** → countdown timer (auto-completes at 0) or count-up

---

## Data Model

### WorkoutPlan
```js
{
  id: string,
  name: string,           // e.g. "Push Day"
  day: string | null,     // "Monday"–"Sunday" or null for any day
  category: string,       // "Strength" | "Cardio" | "HIIT" | "Flexibility" | "Sports" | "Other"
  exercises: Exercise[],
  createdAt: string,      // ISO date YYYY-MM-DD (local)
}
```

### Exercise
```js
{
  id: string,
  name: string,
  type: "reps" | "cardio" | "timed",
  sets: number,           // reps type only
  reps: number,           // reps type only
  weight: string,         // reps type, optional (e.g. "135 lbs")
  duration: number,       // cardio = target minutes (0 = open), timed = target seconds
  notes: string,          // optional form cues, rest time, etc.
}
```

### WorkoutLog
```js
{
  id: string,
  planId: string | null,  // null = ad-hoc
  planName: string | null,// stored so display survives plan deletion
  date: string,           // ISO date YYYY-MM-DD (local)
  status: "Completed" | "In Progress" | "Skipped",
  category: string,
  duration: number | null,// minutes
  notes: string,
}
```

---

## App Pages

| Page | Route Key | Status |
|---|---|---|
| Dashboard | `dashboard` | ✅ Complete |
| Workout Plans | `plans` | ✅ Complete |
| Workout Log | `log` | ✅ Complete |
| Stats | `stats` | ✅ Complete |

---

## File Structure

```
src/
├── App.jsx                     # App shell, page routing, activeSession state
├── App.css                     # Layout — sidebar offset, .page centering
├── index.css                   # Global design system (theme vars, buttons, cards, modals, animations)
├── main.jsx
│
├── context/
│   └── AppContext.jsx           # Global state: plans + logs CRUD, wired to localStorage
│
├── hooks/
│   ├── useLocalStorage.js       # Persistent state hook with try/catch
│   └── useTheme.js              # Dark/light toggle, flash-free init, transition class
│
├── utils/
│   ├── constants.js             # CATEGORIES, EXERCISE_TYPES, DAYS_OF_WEEK, LOG_STATUSES, CATEGORY_COLORS
│   └── helpers.js               # generateId, formatDate, formatDuration, getTodayISO, calcStreak
│
├── components/
│   ├── Sidebar.jsx / .css       # Fixed sidebar nav + theme switch toggle
│   ├── PlanCard.jsx / .css      # Plan summary card (name, day, category, exercise preview)
│   ├── PlanModal.jsx / .css     # Create/Edit plan modal with full exercise builder
│   ├── LogCard.jsx / .css       # Log entry card — readOnly prop hides edit/delete (used on Dashboard)
│   ├── LogModal.jsx / .css      # Create/Edit log modal (date, status, plan link, category, notes)
│   ├── WorkoutSession.jsx / .css# Full-screen active session — exercise nav, per-type trackers, auto-log
│   └── ConfirmDialog.jsx        # Reusable delete confirmation modal (portal-based)
│
└── pages/
    ├── Dashboard.jsx / .css     # ✅ Today's plans, quick stats, recent activity
    ├── Plans.jsx / .css         # ✅ Full CRUD workout plans with category filter
    ├── Log.jsx / .css           # ✅ Full CRUD workout log with dual filters
    └── Stats.jsx / .css         # ✅ Summary cards + weekly bar chart + category breakdown
```

---

## Steps Completed

### Step 1 — Project Setup ✅
- Vite + React scaffolded, dependencies installed
- Folder structure: `components/`, `hooks/`, `context/`, `pages/`, `utils/`
- Full CSS design system in `index.css`: purple palette, dark/light tokens, button variants, cards, badges, form elements, modal shell, animations
- `useLocalStorage` hook, `AppContext` with CRUD, `Sidebar` with mobile drawer, App shell

### Step 1b — Theme Toggle ✅
- Light mode via `[data-theme="light"]` CSS variable overrides
- `useTheme` — synchronous `data-theme` set on init (no flash), `.theme-transitioning` class for smooth 350ms cross-fade
- Toggle switch in sidebar footer — pill track + spring-eased thumb

### Step 2 — Workout Plans ✅
- `Plans.jsx` — category filter chips, responsive card grid, empty states
- `PlanCard.jsx` — name, day badge, category badge, exercise preview (max 4 + overflow), hover-reveal edit/delete
- `PlanModal.jsx` — create/edit with exercise builder: add/remove, type selector (Reps/Cardio/Timed), type-specific fields, notes, inline validation
- `ConfirmDialog.jsx` — reusable portal-based delete confirmation
- All modals use `createPortal` → `document.body`

### Step 3 — Workout Log ✅
- `Log.jsx` — dual filter bar (Status + Category), sorted newest-first list, empty states
- `LogCard.jsx` — inset `box-shadow` status strip (green/amber/gray), date, plan name, badges, duration, notes preview; `readOnly` prop hides edit/delete on Dashboard
- `LogModal.jsx` — date picker, status pill selector, linked plan (auto-fills category), duration, notes textarea
- Linked plan name stored on log entry so it survives plan deletion

### Step 4 — Stats ✅
- 4 summary cards: Total Sessions, Completed (with % rate), 🔥 Day Streak, ⏱ Total Time (with avg)
- Weekly bar chart — last 8 weeks, current week highlighted, spring-animated bars, horizontally scrollable
- Category breakdown — sorted by count, coloured bars matching badge colours, spring-animated
- Empty state if no logs exist
- All computed with `useMemo` from live log data

### Step 5 — Dashboard ✅
- Greeting with today's date and day name
- "Today's Workout" section — shows **all** plans assigned to today's day (supports multiple), or a "Rest Day" card when none assigned; each card shows plan name, category badge, exercise count, and up to 4 exercise name chips
- 3 quick-stat mini-cards: 🔥 Day Streak, 📅 This Week (completed sessions since Monday), ✅ Completion Rate
- Recent Activity feed — last 5 log entries using `<LogCard readOnly />`
- Bugs fixed: double margin on multi-plan cards; `plan.exercises ?? []` guard for old localStorage data

### Step 6 — Active Workout Session ✅

- `App.jsx` — added `activeSession` state; passes `onStartWorkout` prop to all pages (Dashboard uses it, others ignore it); renders `<WorkoutSession>` portal when active; on finish navigates to Log page
- `Dashboard.jsx` — "Start Workout" button now live; calls `onStartWorkout(plan)` for the specific plan clicked
- `WorkoutSession.jsx / .css` — full-screen portal overlay:
  - Header: ✕ Cancel (left), plan name (center), live elapsed timer (right)
  - Thin progress bar + "Exercise X of Y · N done" label
  - Exercise card per exercise with name, optional notes, done badge when complete
  - **Reps tracker**: "Set X of Y" label, big tap-area to count reps, target display, Reset / Complete Set buttons; shows completion state when all sets done
  - **Cardio tracker**: MM:SS stopwatch counting up, optional progress bar toward target minutes, Start/Pause + ✓ Done
  - **Timed tracker**: counts down from target seconds (auto-completes at 0), or counts up if no target; Start/Pause + ✓ Done + Reset
  - Navigation: ← Previous / Next → buttons; last exercise shows 🏁 Finish Workout
  - Finish Workout: calls `addLog` with `{ planId, planName, date: today, status: Completed, category, duration: elapsed minutes }`; session closes and Log page opens

---

## Bugs Found & Fixed

| Bug | Root Cause | Fix |
|---|---|---|
| Theme flash on first load | `useEffect` runs after first render | Set `data-theme` synchronously inside `useState` initializer |
| `calcStreak` breaks with multiple workouts per day | Duplicate dates cause `diff === 0` | Deduplicate with `new Set()` |
| Modal overlay clipped | Stacking context from parent | `createPortal` to `document.body` |
| Light mode overlay black tint | `rgba(0,0,0,0.6)` hardcoded | `--overlay-bg` CSS var, purple-tinted in light mode |
| Button not right-aligned | `.page` lacked `width: 100%` | Added `width: 100%` |
| Modal exercises clip off screen | `<form>` not in flex; `min-height: auto` blocks overflow | `form` → flex column, `min-height: 0` on body |
| Active chips/badges unreadable in light mode | `--purple-300` too light on white | `[data-theme="light"]` override to `--purple-800` |
| Select arrow grey in light mode | Hardcoded SVG stroke | Separate light-mode override SVG |
| Edit/Delete invisible on touch devices | `opacity: 0` until hover | `opacity: 0.4` at rest; `@media (hover: none)` → full opacity |
| 3-col exercise fields cramped on mobile | Fixed `grid-template-columns` | Collapses to 2-col below 480px |
| Log status strip clipped by card border-radius | `::before` pseudo-element bleeds outside radius | Replaced with `box-shadow: inset 4px 0 0 <color>` — respects radius natively |
| Dates logged one day behind | `new Date("YYYY-MM-DD")` parses as UTC midnight | Append `T00:00:00` to parse as local time |
| `getTodayISO` returns UTC date | `.toISOString()` is UTC — wrong after ~8pm in UTC- zones | Built from `getFullYear/Month/Date()` (always local) |
| Streak "yesterday" calc wrong | `Date.now() - 86400000` → UTC | Local date arithmetic with `setDate(getDate() - 1)` |
| Streak breaks near DST transitions | UTC-parsed dates → 23h day → `diff !== 1` | Parse streak dates at noon (`T12:00:00`) |
| Content left-aligned on wide screens | `.page` had no `margin: 0 auto` | Added `margin: 0 auto` |
| Dashboard only showed first today-plan | `plans.find()` returns first match | Switched to `plans.filter()`, renders a card per plan |
| Double bottom margin on today-plan cards | `.db-today-card` has own `margin-bottom`; wrapper also has one | `.db-today-plans .db-today-card { margin-bottom: 0 }` |
| `plan.exercises` crash on old localStorage data | Missing exercises field → `.length` throws | Guard with `plan.exercises ?? []` in Dashboard and WorkoutSession |

---

## Design Decisions

- **Portals for all modals** — guarantees full-screen overlay regardless of stacking context
- **Theme transition class** — transitions only fire during the switch, not on every hover
- **`box-shadow: inset` for status strips** — respects `border-radius` with zero extra CSS
- **Plan name stored on log** — display survives plan deletion
- **Noon for streak date parsing** — `T12:00:00` keeps diffs accurate across DST transitions
- **`min-height: 0` on flex overflow children** — required or `overflow-y: auto` is silently ignored
- **Session state in App.jsx** — `activeSession` lives at shell level so the portal overlays everything; `onStartWorkout` prop passed to all pages (unused pages silently ignore it)
- **WorkoutSession calls `addLog` directly** — it lives inside `AppProvider` so it can use `useApp()` without prop-drilling the function down from App.jsx

---

### Step 7 — Polish ✅
- **Cardio tracker**: "▶ Start" → "▶ Resume" label after pausing; added Reset button (only shows when paused and seconds > 0)
- **Session summary screen**: clicking "🏁 Finish Workout" now shows a summary view (🏁 Workout Complete! · Total Time · Exercises Done/Total) before saving; user can "Save & Go to Log" or "Discard & Exit"
- **Timer freeze on finish**: `finishedElapsed` state snapshots the elapsed time when Finish is clicked — summary shows the frozen value, not a still-counting timer; the global interval stops via `finished` dep
- **`min-height: 0` on `.ws-body`**: fixes overflow-y scroll being silently ignored in flex containers on small screens

---

## Bugs Found & Fixed (Step 7)

| Bug | Root Cause | Fix |
|---|---|---|
| Cardio shows "▶ Start" after pause | Label didn't check `st.seconds > 0` | `st.seconds > 0 ? '▶ Resume' : '▶ Start'` |
| Session timer keeps ticking on summary screen | Interval had no awareness of `finished` state | Added `finished` to interval deps; skip `setElapsed` when `finished` is true |
| Session scroll broken on small screens | `overflow-y: auto` silently ignored without `min-height: 0` on flex child | Added `min-height: 0` to `.ws-body` |

---

## Next Steps

All steps complete — the app is fully built. 🎉

---

## Constants Reference

```js
CATEGORIES     = ['Strength', 'Cardio', 'HIIT', 'Flexibility', 'Sports', 'Other']
EXERCISE_TYPES = ['reps', 'cardio', 'timed']
DAYS_OF_WEEK   = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
LOG_STATUSES   = ['Completed', 'In Progress', 'Skipped']

CATEGORY_COLORS = {
  Strength: 'purple', Cardio: 'blue', HIIT: 'red',
  Flexibility: 'green', Sports: 'yellow', Other: 'gray'
}
```

## localStorage Keys

| Key | Value |
|---|---|
| `ft_plans` | `WorkoutPlan[]` |
| `ft_logs`  | `WorkoutLog[]`  |
| `ft_theme` | `"dark"` \| `"light"` |

---

## Where to Pick Up Next Session

**All 7 steps are complete. The app is fully built.**

The app is production-ready as a client-side workout tracker. Possible future enhancements:
- Cloud sync / backend (Supabase, Firebase)
- Push notifications for scheduled workouts
- Export workout history as CSV
- Personal records (PR) tracking per exercise
- Rest timer between sets (auto-start countdown after "Complete Set")
