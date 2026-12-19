# MyStudyDiaryAI (Study Diary)

> ✅ **Status:** Day 2 completed — functional static web app with a study consistency heatmap and unit tests.

A static web app designed to log study sessions, track current and best streaks, view weekly and monthly summaries, and visualize the last 12 weeks in an activity heatmap to stay motivated.

This is my first hands-on project for the **AI Development Course**, built with an AI-assisted software engineering workflow (rather than *vibe coding*).

## 🚀 Implemented Features

- **Session logging:** Spanish-language form with local-time date input in **`DD/MM/YYYY`** format (defaults to today, editable manually or via calendar picker for past days, future dates disallowed), required topic, and positive study minutes with inline validation.
- **Streak tracking:** Displays both **current streak** (`🔥`) and **best streak** (`🏆`) at equal size. A day counts if it has at least one session, the current streak stays alive if you studied yesterday and haven't logged today yet, multiple sessions on the same day count as one day, and future dates are excluded.
- **Weekly and monthly summaries:** Local-time counters for **total minutes studied this week** (`⏱️`, Monday to Sunday) and **days studied this month** (`📅`), excluding future dates.
- **Activity heatmap (last 12 weeks):** `12 × 7` grid (`84` days, Monday to Sunday) with 5 fixed daily intensity levels (`0`, `<30`, `30–59`, `60–119`, `120+ min`), visually distinct future days with a dashed border, highlighted current day, legend, and accessible day details on hover, focus, or tap.
- **Session history:** Sessions ordered from most recent to oldest (within the same day, the latest added appears first).
- **Local persistence:** Saved in `localStorage` (`diario-estudio-sesiones`) with no server or database required, preserving backwards compatibility with earlier saved sessions.

## 🛠️ Tech Stack

- **Vanilla HTML5, CSS3, and JavaScript:** Zero frameworks, external libraries, or build steps.
- **Responsive design:** Petrol-teal study notebook aesthetic adapted from mobile (`320 px` / `375 px`) to a two-column desktop layout.
- **Direct execution (`file://`):** No ES modules or local file `fetch` calls — opens directly by double-clicking `index.html`.
- **Automated tests:** Pure-logic unit tests using Node's built-in test runner (`node --test`) with zero external dependencies.

## 📂 Project Structure

```text
MyStudyDiaryAI/
├── .gitignore                # Shared repository exclusions (.env and .env.*)
├── README.md                 # Project documentation
├── index.html                # Web structure
├── styles.css                # Styling and responsive layout
├── app.js                    # Local dates, streaks, heatmap logic, and localStorage persistence
└── tests/
    └── heatmap.test.js       # Unit tests with node --test
```

## 💻 How to Use

No server or installation required:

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
