# Digital Notice Board

A pixel-art digital notice board where an organization publishes announcements and users see them instantly. Notices orbit a rotating pixel Earth on the home page, and a full feed and admin dashboard sit behind a role-based login.

**Live demo:** https://digital-notice-board.vercel.app

## Problem Statement

Organizations need a centralized digital system to publish announcements and ensure users receive timely information. Notices end up scattered across emails, chat groups and paper boards, so they are easy to miss. This project puts every announcement in one place and makes new ones impossible to overlook.

## Features

**Admin**
- Create, edit, delete and pin notices
- Set category, priority (normal, important, urgent), audience (everyone or a department) and an optional expiry date
- Dashboard stats: total, urgent, active and published today
- "Seen by X of Y users" with a progress bar and a list of readers

**Users**
- Real-time feed that updates without a refresh (synced across open tabs)
- Filter by category and priority, search, and an "unread only" toggle
- Unread indicators and a live unread count in the navbar
- Toast alerts for new notices and a red banner for urgent ones
- Notices are targeted by department, and expired notices are hidden automatically

**Design**
- Pixel-art theme with a rotating pixel Earth drawn on a canvas
- Several notices orbit the globe continuously. Hover to pause, drag or use the arrows to rotate, and click to read the full notice
- Responsive layout. On phones the orbit becomes a swipeable carousel

## Tech Stack

- HTML5, CSS3 and vanilla JavaScript (ES modules)
- Browser `localStorage` as the data store (no database or backend)
- `BroadcastChannel` API for syncing between tabs
- Canvas 2D for the pixel globe, CSS animations for the orbit
- Google Fonts: Press Start 2P and VT323

No frameworks, no libraries and no build step.

## Project Structure

```
notice-board/
  index.html     Landing page with the 3D orbit hero and login/signup
  feed.html      User notice feed
  admin.html     Admin dashboard
  css/style.css  Pixel theme and layout
  js/app.js      Data layer, auth, shared UI helpers
  js/hero.js     Orbiting notices around the globe
  js/globe.js    Pixel Earth and sun renderer
```

## How to Run

1. Clone the repository:
   ```
   git clone https://github.com/Aishwaryashridhar-1512/Digital-Notice-Board.git
   cd Digital-Notice-Board
   ```
2. Open `index.html` in Chrome, Edge or Firefox. If the page doesn't load fully, serve it locally instead, either with the VS Code **Live Server** extension or by running `python -m http.server` and opening `http://localhost:8000`.
3. No installation or build is needed.

## Demo Accounts

| Role  | Email            | Password |
|-------|------------------|----------|
| Admin | admin@demo.com   | admin123 |
| User (CSE) | user@demo.com | user123 |
| User (ECE) | riya@demo.com | riya123 |

You can also sign up as a new user, and new accounts always get the user role.

## How to Demo

1. Log in as **admin** and publish a notice. Leave "Expires on" blank.
2. In a second tab, log in as a **user**. The notice appears instantly with a toast, or a red banner if it is urgent.
3. Open the notice as the user, then check **Seen by X of Y users** on the admin page.
4. Post a notice for one department (for example CSE) and compare what the CSE and ECE users see.

## Limitations

- Data is stored in each visitor's browser, so notices posted on one device do not appear on another.
- Passwords are stored in plain text in `localStorage`. This is acceptable for a demo only.
- There are no background push notifications.

## Future Scope

- Cloud backend with real multi-device sync (for example Firebase)
- Secure authentication and server-side role permissions
- Push and email notifications
- File attachments and analytics
- Multi-organization support

## License

MIT
