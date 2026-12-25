# MyStudyDiaryAI (Study Diary)

> ✅ **Status:** Active — functional static web app with streaks, weekly study goal, activity heatmap, dark mode, session notes, inline edit/delete, topic breakdown with history filtering, a customizable study timer/Pomodoro, and automated unit tests.
> 🌐 **Live Demo (GitHub Pages):** [https://d-code5.github.io/MyStudyDiaryAI/](https://d-code5.github.io/MyStudyDiaryAI/)

A static web app designed to log study sessions, track current and best streaks, view weekly and monthly summaries, follow a weekly study goal, visualize the last 12 weeks in an activity heatmap, break down time by topic, time sessions with a built-in stopwatch or Pomodoro, and switch between light and dark themes to stay motivated.

This is my first hands-on project for the **AI Development Course**, built with an AI-assisted software engineering workflow (rather than *vibe coding*).

## 🚀 Implemented Features

- **Session logging:** Spanish-language form inside a collapsible accordion (paired with the **02 / Desglose por tema** bar at matching height on a single desktop row, expanding full-width below, and stacking cleanly on mobile), with local-time date input in **`DD/MM/YYYY`** format (defaults to today, editable manually or via calendar picker for past days, future dates disallowed), required topic, positive study minutes with inline validation, in-memory draft/timer indicators on the toggle, auto-close on save with confirmation notice, and scoped `Escape` support.
- **Streak tracking:** Displays both **current streak** and **best streak** inside an aligned 4-column metrics strip with monochrome SVG icons (zero emojis). A day counts if it has at least one session, the current streak stays alive if you studied yesterday and haven't logged today yet, multiple sessions on the same day count as one day, and future dates are excluded.
- **Weekly and monthly summaries:** Local-time counters for **total minutes studied this week** (Monday to Sunday) and **days studied this month**, excluding future dates.
- **Weekly study goal:** Set, edit, or remove an integer weekly goal (`1`–`10080` min) with its trigger integrated inline next to the **Esta semana** label, showing `<studied> / <goal> min`, floored integer percentage, accessible progress bar (`0`–`100 %`), remaining or extra minutes (`+X min`), shared achievement style when met or exceeded, live updates even while editing without losing drafts, inline validation, keyboard support (`Enter`, scoped `Escape`), resilient error handling, and automatic Monday reset in local time.
- **Activity heatmap (last 12 weeks):** Full-width balanced `12 × 7` grid (`84` days, Monday to Sunday) with 5 fixed daily intensity levels (`0`, `<30`, `30–59`, `60–119`, `120+ min`), visually distinct future days with a dashed border, highlighted current day, readable legend, and accessible day details on hover, focus, or tap.
- **Light & dark themes with accessible switch:** Follows the OS/browser theme on first visit (falling back to light) and tracks live system changes until a manual choice is saved. Compact top-right slider switch (`role="switch"`, monochrome sun/moon SVG icons, keyboard `Enter`/`Space` support) persists the manual choice independently and overrides subsequent OS changes. Features a «papel técnico» (technical paper) light palette and a «grafito» (graphite) dark palette with a forest-green accent, tonal dark-mode switch thumb (no harsh white box), WCAG AA contrast, dark-adapted heatmap levels and today outline, `color-scheme` and dynamic `<meta name="theme-color">`, anti-flash inline `<head>` script, brief `150 ms` interruptible transition respecting `prefers-reduced-motion: reduce`, `forced-colors` support, and full UI state preservation when switching.
- **Session notes & optional 30-day cleanup:** Optional multiline notes (up to `280` UTF-16 code units with live counter, near-limit/limit feedback, comfortable reading width with discreet `Ver más` / `Ver menos` toggle, and an opt-in 30-day cleanup checkbox integrated into the history section's top toolbar to automatically clear stored notes after `30` days without opening the app).
- **Inline session editing & deletion:** Compact, discreet icon actions on each history row (`40 × 40 px` touch target, wrapping together with minutes as a single group on narrow screens) aligned cleanly with the session's primary line to edit date, topic, minutes, and note directly inline with validation, unsaved-change indicators, and scoped `Escape`, or delete sessions with inline confirmation, accessible focus restoration, and read-error protection so corrupted storage is never overwritten.
- **Topic breakdown & history filter:** Collapsible accordion panel aligned on the same desktop row as **Registrar sesión** (expanding full-width below with vertically centered title, summary, active filter badge, and chevron) featuring period filters (`1 semana`, `Mes actual`, `3 meses`, `Todo`), proportional bars, Spanish case-/accent-insensitive topic grouping, and click-to-filter history kept in sync across edits and deletions.
- **Study timer & Pomodoro:** Collapsible panel (always collapsed on load and reload with a live state summary in its toggle) supporting **Stopwatch** (up to `24 h`) and customizable **Pomodoro** (presets `25 / 5`, `50 / 10`, `15 / 3`, optional breaks, rounds before long break, and queued mid-cycle changes), half-up rounding from `30 s`, selective transfer to the form preserving topic and note, real-time tab title/live announcements, synthesized local sound alert, and opt-in browser notifications with graceful `file://` fallback.
- **Session history & time-range filter:** Left-aligned editorial rows using unified sans-serif typography with `tabular-nums` (ordered most recent first), paired with a unified top toolbar combining the time-range dropdown (`Hoy` by default, `Últimos 30 días`, `Últimos 6 meses`, available years from `1900`, and `Por revisar (futuras o inválidas)`) and the 30-day note cleanup option. Repeated dates are automatically hidden only in `Hoy` when no topic filter is active (remaining visible in longer ranges or when filtering by topic), the dropdown pauses while a topic filter is active, and empty ranges offer quick-switch shortcuts.
- **Local persistence:** Saved in `localStorage` across separate keys — `diario-estudio-sesiones` (sessions), `diario-estudio-objetivo-semanal` (weekly study goal), `diario-estudio-tema` (manual theme preference), `diario-estudio-notas-limpieza-30d` (30-day note cleanup option), `diario-estudio-ultima-visita` (last local visit date), and `diario-estudio-temporizador` (timer/Pomodoro state and preferences) — with no server or database required, preserving backwards compatibility so saved sessions are never lost.

## 🛠️ Tech Stack

- **Vanilla HTML5, CSS3, and JavaScript:** Zero frameworks, external libraries, or build steps.
- **Editorial/technical responsive design:** Zero emojis (monochrome SVG icons), 100% local serif + monospace + sans system font stacks (no external fonts or CDNs), «papel técnico» light and «grafito» dark palettes with forest-green accents, an aligned 4-column metrics strip, unified borders/radii/typography across controls, a balanced single-row desktop action bar, and clean vertical stacking down to narrow mobile viewports (`320 px` / `375 px`).
- **Direct execution (`file://`):** No ES modules or local file `fetch` calls — opens directly by double-clicking `index.html`.
- **Automated tests:** `251` pure-logic unit tests (`84` suites) using Node's built-in test runner (`node --test`) with zero external dependencies.

## 📂 Project Structure

```text
MyStudyDiaryAI/
├── .gitignore                # Shared repository exclusions (.env and .env.*)
├── README.md                 # Project documentation
├── index.html                # Web structure and anti-flash initial theme script
├── styles.css                # Light/dark theming, transitions, and responsive layout
├── app.js                    # Local dates, streaks, weekly goal, heatmap, notes, inline edit/delete, topic breakdown, timer/Pomodoro, theme switch, and localStorage persistence
└── tests/
    ├── dark-mode.test.js            # Theme normalization and toggle unit tests
    ├── edit-delete-sessions.test.js # Inline edit, delete, and focus unit tests
    ├── heatmap.test.js              # Heatmap and local-date unit tests
    ├── main-screen-layout.test.js   # Collapsible bars, history range filter, and layout-state unit tests
    ├── session-notes.test.js        # Multiline notes and 30-day cleanup unit tests
    ├── study-timer.test.js          # Stopwatch and Pomodoro timer unit tests
    ├── topic-breakdown.test.js      # Topic grouping, periods, and filter unit tests
    └── weekly-goal.test.js          # Weekly study goal unit tests
```

## 💻 How to Use

No server or installation required — use it directly online or offline:

- **Online (GitHub Pages):** open [https://d-code5.github.io/MyStudyDiaryAI/](https://d-code5.github.io/MyStudyDiaryAI/) in any browser.
- **Offline (local file):**
  1. Clone this repository (or download its files):
     ```bash
     git clone https://github.com/D-CODE5/MyStudyDiaryAI.git
     ```
  2. Double-click `index.html` to open it directly in your browser.

### Run Tests (Optional)

With Node.js installed, run from the project root:

```bash
node --test
```
