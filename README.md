# Notes App

A small frontend-only notes app: add, edit, delete and search notes. Notes are saved in the browser's localStorage, so they survive a page reload with no server or account needed.

## Features

- Add a note with a title and body (press the button; validation with friendly errors)
- Edit any note in a dialog
- Delete notes with one click
- Live search across titles and bodies
- Character counter on the note body (2000 max)
- Notes sorted newest first, with a formatted timestamp
- Notes persist in localStorage between visits
- Empty-state message and note count
- Responsive layout for desktop and mobile

## How to use

1. Open `index.html` in any modern browser. No build step or server needed.
2. Type a title and note text, then click **Add note**.
3. Use the search box to filter notes as you type.
4. Click **Edit** to change a note, or **Delete** to remove it.

## Files

- `index.html` - page structure and edit dialog
- `styles.css` - card styling, responsive layout
- `script.js` - note model, validation, search, localStorage persistence, DOM rendering

## Data storage

Notes are stored only in your own browser via `localStorage` (key `notes-app-notes-v1`). Nothing is sent anywhere. Clearing browser site data removes the notes.

## Credits

Built as a daily practice project with AI assistance (Instinct).
