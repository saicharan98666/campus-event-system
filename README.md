# 🎓 Campus Event Management System

A full-stack web application for managing campus club events. Students can browse and register for events; admins can create events, manage participants, send notifications, and view analytics.

---

## 🗄️ Database

**MongoDB** (NoSQL) — runs locally on port `27017`.  
Database name: `campus_events`

---

## 🛠️ Tech Stack

| Layer     | Technology                                      |
|-----------|-------------------------------------------------|
| Frontend  | React 18, Tailwind CSS, Axios, Recharts         |
| Backend   | Node.js, Express.js                            |
| Database  | MongoDB with Mongoose ODM                       |
| Auth      | JWT (JSON Web Tokens) + bcryptjs                |

---

## 📁 Project Structure

```
campus-event-system/
├── backend/
│   ├── config/         # MongoDB connection
│   ├── controllers/    # Route logic
│   ├── middleware/     # Auth middleware (JWT)
│   ├── models/         # Mongoose schemas
│   ├── routes/         # Express route files
│   ├── .env            # Environment variables
│   ├── package.json
│   ├── seed.js         # Demo data seeder
│   └── server.js       # App entry point
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/ # Reusable UI components
    │   ├── context/    # React Auth Context
    │   ├── pages/      # Admin / Student / Auth pages
    │   └── services/   # Axios API calls
    ├── package.json
    ├── postcss.config.js
    └── tailwind.config.js
```

---

## 🚀 Setup & Run

### Prerequisites
- **Node.js** v16 or higher → https://nodejs.org
- **MongoDB** installed and running → https://www.mongodb.com/try/download/community

### Step 1 — Start MongoDB
```bash
# On Linux/Mac
mongod

# On Windows (if installed as a service, it's already running)
# Or run: "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe"
```

### Step 2 — Setup Backend
```bash
cd backend
npm install
```

Seed the database with demo data (admin + student + sample events):
```bash
npm run seed
```

Start the backend server:
```bash
npm run dev       # Development (auto-restarts on changes)
# OR
npm start         # Production
```
Backend runs on: **http://localhost:5000**

### Step 3 — Setup Frontend
Open a **new terminal**:
```bash
cd frontend
npm install
npm start
```
Frontend runs on: **http://localhost:3000**

---

## 🔑 Demo Login Credentials

| Role    | Email                  | Password   |
|---------|------------------------|------------|
| Admin   | admin@campus.edu       | admin123   |
| Student | student@campus.edu     | student123 |

---

## ✨ Features

### Admin
- Dashboard with charts (registrations, event categories)
- Create / Edit / Delete events
- View registered participants per event
- Mark student attendance
- Send notifications to all students
- View all registered students

### Student
- Dashboard with upcoming registered events
- Browse and filter events by category and status
- Register / Cancel event registrations
- Submit star-rated feedback for completed events
- View notifications

---

## 🔧 Environment Variables

`backend/.env`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/campus_events
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
NODE_ENV=development
```

---

## ⚡ Fixes Applied (from original broken zip)

1. **Corrupted zip structure** — brace expansion created junk directory names; fixed with clean structure
2. **Deprecated Mongoose options** — removed `useNewUrlParser` and `useUnifiedTopology` (not valid in Mongoose 7)
3. **Missing `tailwindcss`, `postcss`, `autoprefixer`** — added to frontend `devDependencies`
4. **Missing `postcss.config.js`** — Tailwind CSS requires this file to compile; now included
5. **Missing `.env`** — included with correct defaults
6. **Improved CORS** — backend now accepts both `localhost:3000` and `127.0.0.1:3000`
7. **Added `seed` npm script** — easy one-command database setup
