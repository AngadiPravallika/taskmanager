# TaskFlow – Task Manager with Role-Based Access

A full-stack mobile task management application built with **React Native (Expo)** and a **Node.js + Express** backend backed by **MongoDB**.

---

## 📸 Screenshots

> Run the app and take screenshots — place them in `/screenshots/` and link here.

---

## 🚀 Features Implemented

### ✅ Required Features

**Mobile App (React Native)**
- [x] User login & signup (JWT-based authentication)
- [x] View tasks assigned to user (role-filtered)
- [x] Update task status (pending → in-progress → completed)
- [x] Clean list view with task cards, badges, and status indicators
- [x] Loading states (spinners) and empty states with illustrations
- [x] Session persistence via AsyncStorage (data persists after restart)

**Backend (Node.js + Express)**
- [x] JWT Authentication (login & signup)
- [x] `GET /api/auth/login` — Login
- [x] `POST /api/auth/signup` — Sign up
- [x] `GET /api/tasks` — Get tasks (Admin: all, User: own)
- [x] `POST /api/tasks` — Create task (Admin only)
- [x] `PUT /api/tasks/:id` — Update task status (or full update for Admin)
- [x] `DELETE /api/tasks/:id` — Delete task (Admin only)
- [x] `GET /api/tasks/stats` — Task statistics

**Role-Based Access**
- [x] **Admin**: Create, assign, view all tasks, delete tasks
- [x] **User**: View only assigned tasks, update status of own tasks

### ⭐ Bonus Features

- [x] Delete tasks (Admin only)
- [x] Filter tasks by status (pending, in-progress, completed)
- [x] Filter tasks by priority (high, medium, low)
- [x] Search tasks by title/description
- [x] JWT token-based authentication with persistent sessions
- [x] Dashboard with stats overview + completion rate progress bar
- [x] Task priority system (high / medium / low)
- [x] Task tagging system
- [x] Due date support
- [x] Demo credential quick-fill on login screen
- [x] Pull-to-refresh on all screens
- [x] Polished dark-themed UI with cards, badges, status indicators

---

## 🏗️ Project Structure

```
taskmanager/
├── backend/                    # Node.js + Express API
│   ├── config/
│   │   └── db.js               # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js   # Login, Signup, GetMe
│   │   ├── taskController.js   # CRUD + Stats
│   │   └── userController.js   # User management
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.js             # User schema (name, email, role)
│   │   └── Task.js             # Task schema (title, status, priority…)
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── server.js               # App entry point
│   ├── seed.js                 # Demo data seeder
│   └── .env.example
│
└── mobile/                     # React Native (Expo)
    ├── src/
    │   ├── context/
    │   │   └── AuthContext.js  # Global auth state + AsyncStorage
    │   ├── navigation/
    │   │   └── AppNavigator.js # Stack + Tab navigation
    │   ├── screens/
    │   │   ├── LoginScreen.js
    │   │   ├── SignupScreen.js
    │   │   ├── DashboardScreen.js
    │   │   ├── TaskListScreen.js
    │   │   ├── TaskDetailScreen.js
    │   │   ├── CreateTaskScreen.js
    │   │   └── ProfileScreen.js
    │   ├── services/
    │   │   └── api.js          # Axios instance + all API calls
    │   └── utils/
    │       └── theme.js        # Colors, spacing, radius tokens
    └── App.js
```

---

## ⚙️ Setup Instructions

### Prerequisites

- Node.js ≥ 18
- MongoDB Atlas account (or local MongoDB)
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your phone (or an emulator)

---

### Backend Setup

```bash
# 1. Navigate to backend
cd backend

# 2. Install dependencies
npm install

# 3. Create your .env file
cp .env.example .env
# Edit .env with your MongoDB URI and a strong JWT secret

# 4. (Optional) Seed demo data
npm run seed

# 5. Start the server
npm run dev         # development (with nodemon)
# or
npm start           # production
```

Your API will be available at: `http://localhost:5000`

**Environment Variables:**

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for JWT signing |
| `JWT_EXPIRES_IN` | Token expiry (e.g. `7d`) |

---

### Mobile App Setup

```bash
# 1. Navigate to mobile
cd mobile

# 2. Install dependencies
npm install

# 3. Configure the API URL
# Open src/services/api.js and update BASE_URL:
# - For physical device: use your machine's local IP, e.g., http://192.168.1.10:5000/api
# - For emulator: http://10.0.2.2:5000/api (Android) or http://localhost:5000/api (iOS)
# - For production: your deployed backend URL

# 4. Start Expo
npm start

# Then scan the QR code with Expo Go app (iOS/Android)
# or press 'a' for Android emulator / 'i' for iOS simulator
```

---

## 🔑 API Reference

### Auth

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/signup` | Public | Register a new user |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Private | Get current user |

### Tasks

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/tasks` | Private | Get tasks (role-filtered) |
| GET | `/api/tasks/stats` | Private | Get task counts by status |
| GET | `/api/tasks/:id` | Private | Get single task |
| POST | `/api/tasks` | Admin | Create a new task |
| PUT | `/api/tasks/:id` | Private | Update task (Admin: all fields, User: status only) |
| DELETE | `/api/tasks/:id` | Admin | Delete a task |

### Users

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/users` | Admin | Get all users |
| GET | `/api/users/:id` | Admin | Get user by ID |
| PUT | `/api/users/profile` | Private | Update own profile |

**Query Parameters for GET /api/tasks:**
- `status` — filter by status (`pending`, `in-progress`, `completed`)
- `priority` — filter by priority (`low`, `medium`, `high`)
- `search` — search in title and description

---

## 🎭 Demo Credentials

After running `npm run seed` in the backend:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@taskmanager.com | admin123 |
| User | alice@taskmanager.com | user123 |
| User | bob@taskmanager.com | user123 |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native (Expo) |
| Navigation | React Navigation (Stack + Bottom Tabs) |
| State | React Context API |
| HTTP Client | Axios |
| Persistence | AsyncStorage |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) + bcryptjs |

---

## 📦 Deployment Notes

**Backend** can be deployed to:
- **Render** (free tier) — set env vars in dashboard
- **Railway** — `railway up`
- **Heroku** — `git push heroku main`

**Mobile** can be:
- Built with `expo build:android` / `expo build:ios`
- Published with `expo publish` (Expo Go compatible)
- Update `BASE_URL` in `src/services/api.js` to your deployed backend URL before building

---

## 📄 License

MIT — free to use and modify.
