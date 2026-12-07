# BODYVERSE – Your Life. Your Body. Your Digital Twin.

**BETATHON 2026 – Fitness Track**

BODYVERSE is an AI-powered Human Digital Twin web application built to help everyday users understand how daily lifestyle habits—sleep, water intake, steps, exercise, nutrition, screen time, and stress—connect to six interconnected physiological systems.

> **Educational Notice:** BODYVERSE provides evidence-based educational lifestyle insights and estimates. It does **not** diagnose diseases, measure internal organ health, or replace professional medical advice.

---

## Tech Stack

- **Frontend:** React.js, Vite, React Router, Chart.js (`react-chartjs-2`), Lucide React Icons, Custom CSS (Glassmorphism + Dark/Light Themes)
- **Backend:** Node.js, Express.js, REST APIs, `bcryptjs`, `jsonwebtoken` (JWT)
- **Database:** SQLite (`node:sqlite` built into Node.js)
- **AI Engine:** Google Gemini API (`GEMINI_API_KEY` in `backend/.env`) + Automatic Rule-Based Educational Fallback Engine

---

## Project Structure

```text
BODYVERSE/
├── backend/
│   ├── config/          # Environment variables loader
│   ├── controllers/     # Route logic (auth, user, lifestyle, bodySystems, AI, reports)
│   ├── database/        # SQLite connection, schema creation & seed scripts
│   ├── middleware/      # JWT authentication & centralized error handling
│   ├── routes/          # Express REST API routers
│   ├── services/        # AI prompt/fallback engine & wellness score calculator
│   ├── utils/           # Input validation helpers
│   ├── app.js           # Express server entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # HumanBodyTwin SVG, AppLayout, DisclaimerBanner, ProtectedRoute
│   │   ├── context/     # AuthContext & ThemeContext
│   │   ├── pages/       # 9 complete pages (Landing, Auth, Onboarding, Dashboard, Twin, Analysis, Tracker, Reports, Assistant)
│   │   ├── services/    # API client wrapper
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Quick Start (VS Code)

### 1. Start the Backend (Terminal 1)
```bash
cd backend
npm install
npm run init-db
npm run dev
```
Backend runs at `http://localhost:5000`.

### 2. Start the Frontend (Terminal 2)
```bash
cd frontend
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

### 3. Optional: Enable Gemini AI
Open `backend/.env` and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
If `GEMINI_API_KEY` is blank or unavailable, BODYVERSE automatically uses its built-in rule-based educational engine.

---

## Demo Account

Click **"Try Demo Account"** on the Login page, or sign in with:
- **Email:** `demo@bodyverse.app`
- **Password:** `Demo@1234`

The demo account is pre-seeded with 14 days of lifestyle records so you can immediately explore week-over-week trends, dynamic Digital Twin status colors, AI analysis, and reports.
