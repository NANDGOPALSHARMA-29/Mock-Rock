# Mock & Rock 

AI-powered mock interview platform that helps users practice real-world interviews through personalized AI-generated questions, voice-based answers, and instant performance feedback.

## Features
- AI-generated interview questions
- Resume-based interview preparation
- Voice-based answers
- Speech-to-text
- AI answer evaluation & scoring
- Personalized feedback

**Team Mafias**  
Nand Gopal Sharma · Shubham Kumar · Saurabh Singh · Mohit Saraswat

## Local environment files

- Backend secrets and local settings go in `backend/.env`. Copy the keys from `backend/.env.example` and fill in your own values.
- The frontend API URL goes in `frontend/.env` as `VITE_API_URL=http://localhost:5000`. A starter file is provided at `frontend/.env.example`.
- Do not commit `.env` files or put secrets in variables prefixed with `VITE_`.

## Deployment

This repository is arranged as a monorepo with a Vite frontend and Express backend.

### Backend (Render Web Service)

- Root directory: `backend`
- Build command: `npm install`
- Start command: `npm start`
- Node.js: `22.3.0` or newer
- Set `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, and `CLIENT_URL` in the Render environment settings.
- Set `CLIENT_URL` to the exact public frontend origin, without a trailing slash.

### Frontend (Vercel)

- Root directory: `frontend`
- Build command: `npm run build`
- Output directory: `dist`
- Add `VITE_API_URL` with the backend's public origin, for example `https://your-api.onrender.com` (no `/api` suffix).
- `frontend/vercel.json` configures SPA routing so `/login`, `/signup`, and `/dashboard` work on direct visits and refreshes.

After deploying, verify signup, login, logout, resume PDF upload, AI question generation, and interview history on the public site.
