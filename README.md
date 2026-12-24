# Gym Workout Tracker & Exercise Explorer

A responsive, multi-page vanilla web application designed to plan a 3-day gym split, explore exercises from an external REST API, log custom workouts, track weekly weight progression in an editable table, and monitor overall training volume and completion progress.

Built as the final project for the Web Development course (B.Sc. in Computer Engineering and Artificial Intelligence, Epicode).

---

## Pages & Features

1. **Home Dashboard (`index.html`)**
   - **Weekly Overview:** dynamic progress bar (`<progress>`), completed sessions counter, total completed volume (`sets × reps × kg`), and weekly goal synced with the athlete profile.
   - **Interactive Today's Workout:** Day 1 / Day 2 / Day 3 quick switcher showing scheduled exercises and completion status directly on the dashboard, plus a Reset Week button that resets all completion flags for a new training week without deleting saved exercises or logged weights.
   - **Your Split:** live summary cards for Day 1, Day 2, and Day 3 showing completed/total exercise counts and dynamic `Completed` / `Pending` badges.

2. **Exercise Library (`exercises.html`)**
   - Fetches real exercise data asynchronously from the public wger Workout Manager REST API v2.
   - Live text search (`input`), muscle group filter (`change`), and one-click filter reset.
   - Per-card Day selector (Day 1–3) and Starting Weight (kg) input to add API exercises directly to the chosen training day via Event Delegation, persisting to `localStorage`.

3. **Workout Diary & Weekly Progression (`workouts.html`)**
   - Day 1 / Day 2 / Day 3 tab navigation with dynamic checklist rendering.
   - **Custom Exercise Form (JS-validated):** validates name, day (`1–3`), sets (`1–15`), reps (`1–200`), weight (`0–500 kg`), rest (`15–300 s`), and optional notes, logging submissions to the console and showing inline UI feedback.
   - Interactive Event Delegation for toggling exercise completion (`Mark Completed` / `Undo`), deleting exercises, and marking an entire day completed.
   - **Editable Weekly Progression Table:** spreadsheet-style numeric inputs for `Week 1` through `Week 4` that automatically validate and persist weight changes to `localStorage` on `change` events (updating the card summary live when Week 1 weight changes).

4. **Athlete Profile (`profile.html`)**
   - **Athlete Stats:** dynamically aggregates Total Sessions, Total Volume (kg), and Saved Exercises from stored workouts.
   - **Profile Settings Form (JS-validated):** validates athlete name, body weight (`30–250 kg`), and weekly goal (`1–7 days`), persisting JSON data in `localStorage` and prefilling fields on reload.

5. **Simulated Login (`login.html`)**
   - **Login Form (JS-validated):** validates email format and minimum password length (`>= 6` characters), persists login state in `localStorage`, updates the shared navbar status across all 5 pages, and supports one-click logout.

---

## Technologies & Architecture

- **HTML5:** semantic structure (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), strict heading hierarchy (`h1 → h2 → h3`), accessible form labels (`<label for>`), and SEO `<meta>` tags (`description`, `keywords`, `author`) on all 5 pages.
- **CSS (`css/root.css`, `css/style.css`):** CSS custom properties, dark theme with System UI font stack (zero external font/icon CDNs), Flexbox responsive layout, `@media (max-width: 768px)` breakpoint, `:hover` / `:active` transitions, `@keyframes bgGlow` background animation, and translucent glass-style buttons (`backdrop-filter`).
- **Vanilla JavaScript (`script.js`):** single shared script with page-level DOM guards, `async/await` + `fetch()` + `try/catch` + `response.ok` handling, Event Delegation (`.closest()` + `dataset`), dynamic DOM creation via `createElement` and `textContent`, and client-side persistence via `localStorage` (`userEmail`, `userProfile`, `workouts`).

---

## External API

- **API:** [wger Workout Manager REST API v2](https://wger.de/api/v2/exerciseinfo/?language=2&limit=50)
- **Authentication:** public, keyless JSON endpoint (no API key required).
- **Data Handling:** normalizes raw API records by extracting English translations (`language === 2`), category names, and equipment with safe fallbacks (`"Other"`, `"Bodyweight"`), displaying loading status and graceful error feedback if the request fails.

---

## Project Structure

```text
gym-workout-tracker/
├── index.html
├── exercises.html
├── workouts.html
├── profile.html
├── login.html
├── script.js
├── README.md
└── css/
    ├── root.css
    └── style.css
```

---

## How to Run Locally

1. Clone or download this repository:
   ```bash
   git clone https://github.com/magistrofrancesco14-max/gym-workout-tracker.git
   ```
2. Open the `gym-workout-tracker` folder in **VS Code**.
3. Start **Live Server** (right-click `index.html` → _Open with Live Server_) or serve the folder via any local static HTTP server.
4. _(Note: Authentication and workout storage are simulated client-side using `localStorage`; no backend is required. An internet connection is only needed on `exercises.html` to load exercises from the wger API.)_

---

## Author

**Francesco Magistro**  
B.Sc. in Computer Engineering and Artificial Intelligence — Epicode  
Web Development Project (December 2026)
