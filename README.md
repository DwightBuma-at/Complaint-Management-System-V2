# Davao City Barangay — Complaint Management System

A full-stack Complaint Management System built with React (Vite + TypeScript), Tailwind CSS, React Router, Axios, and Node.js / Express (ES modules).

## Quick Start

```powershell
git clone https://github.com/DwightBuma-at/Complaint-Management-System-V2.git
cd Complaint-Management-System-V2
npm run install:all
npm run dev
```

## Local URLs

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`
- Health check: `http://localhost:5000/api/health`

## Scripts (run from root)

- `npm run install:all` — install dependencies in root, `frontend/`, and `backend/`
- `npm run dev` — start backend and frontend together with auto-reload
- `npm run build` — build the frontend for production
- `npm run lint` — lint both `backend/` and `frontend/`
- `npm start` — start the backend server

## Dev Login

The temporary in-memory dev user credentials live in `backend/.env` (`DEV_USER_EMAIL` and `DEV_USER_PASSWORD`). This user is automatically disabled when `NODE_ENV=production`.

All user data access is isolated in `backend/src/repositories/user.repository.js` so you can swap in a real database later without changing services or controllers.

## Adding a New Page

1. Create a new folder and page component under `frontend/src/pages/<module>/<ModuleName>Page.jsx`.
2. Wrap it with `MainLayout` (for signed-in pages) or `AuthLayout` (for public auth pages).
3. Register the route in `frontend/src/routes/AppRoutes.jsx` (inside `<ProtectedRoute />` if authentication is required).

## Adding a New API Route

1. Add request validation schemas in `backend/src/validators/`.
2. Add data access functions in `backend/src/repositories/` and business logic in `backend/src/services/`.
3. Add controller handlers in `backend/src/controllers/`.
4. Create `backend/src/routes/<module>.routes.js` (using `requireAuth` and `validate(...)` where needed) and mount it in `backend/src/routes/index.js`.
