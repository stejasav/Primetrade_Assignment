# Primetrade Assignment — Full Stack Task Manager

A full-stack task management application built as part of the Primetrade.ai assignment.

This application includes:
- User registration & login  
- JWT authentication  
- Protected dashboard  
- Task CRUD  
- Kanban board (To Do / In Progress / Done)  
- Real-time stats and activity feed  

---

## 🧱 Tech Stack

| Layer | Technology |
|------|-----------|
| Frontend | React, Tailwind CSS, Axios |
| Backend | Node.js, Express |
| ORM | Prisma |
| Database | SQLite |
| Auth | JWT + bcrypt |

---

## 📂 Project Structure

```
assignment-Primetrade/
├── backend/     # Express + Prisma API
└── frontend/    # React + Tailwind app
```

---

## 🚀 Local Setup

### Prerequisites
- Node.js 18+
- npm

---

## 1️⃣ Clone the repository

```bash
git clone https://github.com/stejasav/Primetrade_Assignment
cd assignment-Primetrade
```

---

## 2️⃣ Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` folder:

```
DATABASE_URL="file:./dev.db"
JWT_SECRET="super_secret_key"
PORT=4000
```

Run database migrations and start the server:

```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

Backend will run at:

```
http://localhost:4000
```

Health check:

```
http://localhost:4000/health
```

---

## 3️⃣ Setup Frontend

Open a new terminal:

```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` folder:

```
REACT_APP_API_BASE_URL=http://localhost:4000
```

Start the frontend:

```bash
npm start
```

Frontend will run at:

```
http://localhost:3000
```

---

## 4️⃣ Using the App

1. Open `http://localhost:3000`
2. Register a new account
3. Login
4. You will be redirected to the dashboard
5. Create, update, move and delete tasks in the Kanban board
6. Stats update in real-time
7. Logout clears the session

---

## 5️⃣ API Overview

| Method | Route | Description |
|--------|-------|-------------|
| POST | /auth/register | Register user |
| POST | /auth/login | Login user |
| GET | /me | Get logged-in user |
| GET | /tasks | Get all tasks |
| POST | /tasks | Create task |
| PATCH | /tasks/:id | Update task |
| DELETE | /tasks/:id | Delete task |

All task routes require JWT authentication.

---

## ✅ Assignment Highlights

- Secure JWT authentication  
- Protected routes  
- Prisma ORM with SQLite  
- Kanban task management  
- Modern UI with Tailwind  
- Fully functional backend & frontend  

---

## 👤 Author

Tejasav Singh
