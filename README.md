# Week 4 – Full-Stack Project Management Dashboard

A full-stack task and project management application built with React, Express, Node.js and MongoDB Atlas.

## Features
- User registration and login with JWT authentication
- Password hashing with bcrypt
- User-specific task storage
- Create, edit, delete and update tasks
- Task status: To Do, In Progress, Completed
- Priority: Low, Medium, High
- Search and status filtering
- Dashboard statistics
- Kanban board with drag-and-drop status updates
- Responsive interface
- Protected API routes

## Requirements
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

## 1. Configure the backend
```bash
cd backend
npm install
```
Copy `.env.example` to `.env` and set:
- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: a long random secret
- `PORT`: 5000 (optional)

Start the API:
```bash
npm run dev
```
API health check: `http://localhost:5000/api/health`

## 2. Configure the frontend
Open another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## 3. Deployment
- Deploy `backend` to Render. Set `MONGO_URI`, `JWT_SECRET`, and `NODE_ENV=production` in Render environment variables.
- Deploy `frontend` to Vercel. Set `VITE_API_URL` to your deployed backend URL plus `/api`.
- In Render, set `CLIENT_ORIGIN` to your deployed Vercel URL.
- Redeploy after setting environment variables.

## API overview
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- All task routes require `Authorization: Bearer <token>`.

## Security notes
Never commit `.env`, MongoDB credentials, or JWT secrets. The included `.env.example` contains placeholders only.
