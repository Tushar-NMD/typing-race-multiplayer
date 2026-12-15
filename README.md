# TypeVerse — Multiplayer Typing Race Platform

TypeVerse is a full-stack typing speed and accuracy web application built with **React**, **Tailwind CSS**, **Node.js**, **Express**, **MongoDB**, and **Socket.IO**. It supports instant typing tests on the landing page, solo practice, AI-assisted Ghost AI races, real-time multiplayer rooms, leaderboards, match history, friends, notifications, and customizable typing settings.

---

## Tech Stack

### Frontend
- **React 19** with **Vite**
- **Tailwind CSS** + custom CSS design tokens
- **React Router** (`react-router-dom`) for client-side routing
- **Axios** for REST API requests
- **Socket.IO Client** (`socket.io-client`) for real-time multiplayer communication
- **Apache ECharts** (`echarts`, `echarts-for-react`) for WPM and accuracy performance charts
- **Lucide React** (`lucide-react`) for UI icons
- **Google OAuth** (`@react-oauth/google`) for Google sign-in

### Backend
- **Node.js** & **Express 5** (TypeScript)
- **MongoDB** with **Mongoose** ODM
- **Socket.IO** for room state, live player progress, countdowns, and match results
- **JWT** (`jsonwebtoken`) & **bcryptjs** for authentication
- **Google Auth Library** (`google-auth-library`) for verifying Google ID tokens
- **Express Validator** (`express-validator`) for request validation
- **Google Gemini SDK** (`@google/genai`) for AI-generated typing prompts and post-match coach feedback

---

## Features

1. **Landing Page Typing Test (`/`)**
   - Immediate typing test with selectable durations (`15s`, `30s`, `60s`, `120s`)
   - Interactive on-screen keyboard highlighting expected, pressed, and incorrect keys
   - Real-time WPM, accuracy, and countdown timer
   - Live and post-test WPM & accuracy chart powered by `ResultChart` (Apache ECharts)

2. **Authentication (`/`, `AuthModal`)**
   - Email/password Sign Up and Sign In
   - Google OAuth sign-in
   - Protected routes for authenticated pages

3. **Dashboard (`/dashboard`)**
   - Career stats overview (`Highest WPM`, `Average WPM`, `Accuracy`, `Games Played`)
   - Quick navigation cards for `Solo Practice`, `Ghost AI`, and `Multiplayer`
   - Recent matches summary
   - Top navigation bar with `Back to Home`, real-time `NotificationBell`, and `Profile`

4. **Solo Practice & Results (`/practice`, `/practice/game`)**
   - Configurable difficulty (`easy`, `medium`, `hard`), duration, language (`english`, `spanish`, `french`, `german`), or custom text
   - Live WPM, accuracy, mistakes, and timer
   - Saved practice results and performance chart (`WPM` vs `Accuracy (%)`)

5. **Ghost AI Race & AI Coach (`/ai-practice`, `/ai-practice/game`)**
   - Topic selection (`sci-fi`, `cyberpunk`, `coding history`, `fantasy`) and text length (`easy`, `medium`, `hard`)
   - AI-generated typing passages via `@google/genai`
   - Opponent modes: `Adaptive` (adjusts to your speed) and `Fixed 60 WPM`
   - Post-race AI Coach feedback with targeted practice drills based on missed keys

6. **Multiplayer Lobby (`/multiplayer`)**
   - **Create Room**: Configure max players (`2`, `4`, `6`, `8`), duration (`15s`, `30s`, `60s`, `120s`), language, optional password, and public/private visibility
   - **Join Room**: Join directly using a 6-character room code
   - **Public Rooms**: Browse open rooms, check player capacity/status, and join (with password prompt if locked)

7. **Waiting Room (`/multiplayer/waiting`)**
   - Displays 6-character room code, host indicator, sprint duration, language, and shareable invite link
   - Real-time player list updates via Socket.IO (`room-state`, `player-joined`, `player-left`, `player-ready-status`, `all-players-ready`)
   - Ready toggle for players and 3-second countdown (`game-starting`) triggered by the host

8. **Multiplayer Race & Results (`/multiplayer/game`)**
   - Real-time typing arena with live `Time`, `Speed`, `Accuracy`, and `Progress` stats
   - Live Grid sidebar displaying real-time progress bars, WPM, and accuracy for all connected players
   - Live performance graph during the race
   - Final Standings podium with winner badge, WPM, accuracy, completion time, and velocity chart

9. **Leaderboard (`/leaderboard`)**
   - Tabs for `All-Time Global`, `Weekly Sprint`, `Monthly Season`, and `Friends Circle`
   - Top 3 podium display, username search, and sorting (`Avg WPM`, `Peak WPM`, `Accuracy`, `Races`)

10. **Match History (`/history`)**
    - Summary metrics (`Total Races`, `Best Speed`, `Avg Accuracy`)
    - Mode filters (`All Matches`, `Practice`, `Ghost AI`, `Multiplayer`)
    - Match log table showing date, mode, speed, accuracy, and rank

11. **Friends (`/friends`)**
    - Search users by username and send friend requests
    - Accept or decline incoming friend requests
    - Manage connected friends and add suggested racers

12. **Profile & Achievements (`/profile`)**
    - View and edit display name and email
    - Lifetime metrics (`Peak`, `Average`, `Accuracy`, `Races`, `Wins`) and milestone achievements

13. **Settings (`/settings`)**
    - Interface theme (`dark`, `light`, `system`), prompt font size (`small`, `medium`, `large`)
    - Mechanical typing sound toggle, keyboard layout (`qwerty`, `dvorak`, `colemak`), and default practice language
    - Session sign-out

---

## Screenshots

### 1. Landing Page
![Landing Page](./screenshots/landingpage.png)

### 2. Sign Up / Sign In
![Sign Up](./screenshots/signup.png)

### 3. Dashboard
![Dashboard](./screenshots/dashboard.png)

### 4. Notifications
![Notifications](./screenshots/notification.png)

### 5. Solo Practice Setup
![Solo Practice Setup](./screenshots/practice.png)

### 6. Solo Practice Typing
![Solo Practice Typing](./screenshots/start%20pracice%20typeing.png)

### 7. Solo Practice Result
![Solo Practice Result](./screenshots/practice%20result.png)

### 8. Ghost AI Setup
![Ghost AI Setup](./screenshots/ghostAi.png)

### 9. Ghost AI Race
![Ghost AI Race](./screenshots/ghostAI%20practice%20typing.png)

### 10. Ghost AI Result & Coach Feedback
![Ghost AI Result](./screenshots/ghost%20result.png)

### 11. Multiplayer Lobby
![Multiplayer Lobby](./screenshots/multiplayer.png)

### 12. Waiting Room
![Waiting Room](./screenshots/waiting%20room.png)

### 13. Leaderboard
![Leaderboard](./screenshots/leaderboard.png)

### 14. Match History
![Match History](./screenshots/history.png)

### 15. Friends
![Friends](./screenshots/friend.png)

### 16. Settings
![Settings](./screenshots/setting.png)

---

## Project Structure

```text
typing-race-multiplayer/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── controllers/     # Route controllers (auth, rooms, matches, friends, notifications, achievements, ai)
│   │   ├── middleware/      # JWT auth & error handling
│   │   ├── models/          # Mongoose schemas (User, Room, Match, Result, FriendRequest, Notification, Achievement)
│   │   ├── routes/          # Express API route definitions
│   │   ├── socket/          # Socket.IO handlers for rooms and live matches
│   │   ├── utils/           # Room code & JWT helpers
│   │   └── server.ts        # Express + HTTP + Socket.IO entry point
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
└── frontend/
    ├── src/
    │   ├── components/      # AuthModal, DashboardLayout, Navbar, Sidebar, NotificationBell, ResultChart, ProtectedRoute
    │   ├── context/         # AuthContext, SocketContext, NotificationContext, SettingsContext, AchievementContext
    │   ├── pages/           # Landing, Dashboard, Practice, PracticeGame, AIPracticeSetup, AIGame, Multiplayer, WaitingRoom, MultiplayerGame, Leaderboard, History, Friends, Profile, Settings, About
    │   ├── services/        # Axios API client and service modules
    │   ├── styles/          # Design system CSS tokens
    │   ├── utils/           # Typing text pools and WPM/accuracy helpers
    │   ├── App.jsx
    │   └── main.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## API & Socket Overview

### REST Endpoints (`/api`)
- `/api/auth` — `POST /signup`, `POST /login`, `POST /google`, `GET /me`, `PUT /profile`
- `/api/rooms` — `GET /`, `GET /:roomCode`, `POST /`, `POST /:roomCode/join`, `POST /:roomCode/leave`, `DELETE /:roomCode`
- `/api/matches` — `POST /practice`, `GET /history`, `GET /stats/me`, `GET /leaderboard`, `GET /leaderboard/friends`, `GET /:matchId`
- `/api/friends` — `GET /`, `GET /search`, `GET /suggestions`, `GET /requests/pending`, `POST /request/:userId`, `PUT /request/:requestId/accept`, `PUT /request/:requestId/reject`, `DELETE /:friendId`
- `/api/notifications` — `GET /`, `PUT /:notificationId/read`, `PUT /read-all`, `DELETE /:notificationId`, `DELETE /`
- `/api/achievements` — `GET /`, `GET /:achievementId`, `GET /leaderboard/top`, `GET /stats/global`
- `/api/ai` — `GET /prompt`, `POST /coach`

### Socket.IO Events
- **Client to Server**: `join-room`, `leave-room`, `toggle-ready`, `start-game`, `typing-progress`, `game-complete`, `end-game`
- **Server to Client**: `room-state`, `player-joined`, `player-left`, `player-ready-status`, `all-players-ready`, `game-starting`, `player-progress`, `player-finished`, `game-ended`, `error`

---

## Getting Started

### Prerequisites
- Node.js (v22+)
- MongoDB (local instance or MongoDB Atlas connection string)

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `backend/.env` based on `backend/.env.example`:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/typeverse
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CORS_ORIGINS=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

Start the backend development server:

```bash
npm run dev
```

Build and run in production:

```bash
npm run build
npm start
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

Start the frontend development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```
