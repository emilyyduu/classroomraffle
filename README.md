# 🎟️ Class Raffle System

A simple local raffle system for teachers — manage students, track tickets, and draw weekly winners.

---

## Setup (one-time)

### 1. Install Node.js
Download from https://nodejs.org (choose the LTS version)

### 2. Install dependencies
Open a terminal in this folder and run:
```
npm install
```

---

## Running the app

```
npm start
```

Then open your browser and go to: **http://localhost:3000**

That's it! The app runs entirely on your computer — no internet needed.

---

## How to use

### Students tab
- **Add a student** — type their name, set how many raffle tickets they have, click Add
- **Adjust tickets** — use the + / − buttons on each student to change their ticket count
- **Remove a student** — click the ✕ button
- **Rename a class** — click "✏️ Rename class" to give your class a custom name

### Draw tab
- See the ticket pool (who has how many tickets)
- Enter the prize name (e.g. "Lolly", "Sticker", "Free homework pass")
- Click **Draw a Winner!** — a winner is chosen randomly, weighted by ticket count
- The winner popup shows their odds so it feels fair

### History tab
- Every draw is saved automatically with the date, class, winner, and prize
- Click "Clear history" to start fresh

---

## Two classes

The app comes with **Class 1** and **Class 2** already set up. You can rename them anything you like (e.g. "Year 4A", "Period 3"). Switch between them using the buttons at the top.

---

## Your data

All student data is saved in `db/data.json` — it persists between restarts. You can back it up by copying that file.

---

## Stopping the app

Press `Ctrl + C` in the terminal window.
