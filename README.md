# QDaily — Daily Task Manager & Productivity Tracker

A clean, responsive single-page task manager built with **Vanilla JavaScript (ES6+)**, **HTML5**, **CSS3**, and **Bootstrap 5**. Designed with a centralized state architecture, persistent browser storage, and XSS-safe DOM rendering.

## Key Features

- **Persistent Storage:** Automatically saves tasks, completion states, and priorities to `localStorage`.
- **Task Priorities & Inline Editing:** Assign priority levels (`Normal`, `High`, `Urgent`) and edit any task inline via double-click (`Enter` to save, `Esc` to cancel).
- **Real-Time Filtering & Analytics:** Filter tasks by status (`All`, `Active`, `Completed`), track live completion statistics with a dynamic progress bar, and bulk-clear completed items.
- **Security & Performance:** Uses `DocumentFragment` for batched DOM updates, event delegation for dynamic list items, and strict `textContent` rendering to prevent XSS vulnerabilities.

## Tech Stack

- **Core:** Vanilla JavaScript (ES6+), HTML5, CSS3
- **UI Framework:** Bootstrap 5.3, Bootstrap Icons, Google Fonts (`Comfortaa`)
- **Browser APIs:** Web Storage (`localStorage`), DOM Event Delegation

## Getting Started

1. Clone the repository:
   ```bash
   git clone [https://github.com/Sanechka112/QDaily.git](https://github.com/Sanechka112/QDaily.git)
