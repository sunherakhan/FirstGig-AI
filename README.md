# FirstGig AI

**Your First Step Towards Your Career.**

FirstGig AI is a full-stack, AI-powered platform that connects college students, fresh graduates, and beginners with small work opportunities—freelance micro-gigs, beginner-friendly tasks, internships, and mini-projects—without requiring prior professional experience.

---

## Problem Statement

**AI-Powered Discovery and Matching of Small Work Opportunities for Students.**

Students and fresh graduates often face a catch-22 when entering the job market: entry-level jobs ask for prior work experience, yet beginners have few accessible channels to earn that first real-world experience. Meanwhile, startups and small teams have short-duration, scoped tasks that beginners can successfully complete with clear matching and guidance.

## Proposed Solution

FirstGig AI bridges this gap with a two-sided platform featuring:
1. **Beginner-Friendly Opportunity Discovery** with multi-criteria search and filters (category, skills, experience level, work mode, paid/unpaid).
2. **Transparent Content-Based AI Recommendation Engine** powered by **Scikit-learn TF-IDF Vectorization and Cosine Similarity** that scores opportunities `0–100%`, surfaces matching & missing skills, explains why an opportunity is recommended, and provides actionable skill-improvement suggestions.
3. **End-to-End Student & Employer Workflows** including secure authentication, student portfolios, application status pipelines, and Trust & Safety guardrails.

---

## Key Features

- **Landing Page**: Hero section (*"Your Skills. Your First Opportunity."*), interactive live TF-IDF AI match preview, How It Works, Student & Business benefits, clearly labeled demo metrics & sample stories, and safety highlights.
- **Role-Based Authentication**: Separate **Student** and **Employer** registration & login flows with PBKDF2-HMAC-SHA256 password hashing and signed JWT authentication.
- **Student Dashboard**: Profile completion meter, top AI recommendations, application status donut chart, category breakdown chart, skills overview, and portfolio summary.
- **Student Profile Editor**: Edit college, education, skills, interests, availability, experience level, bio, and project links.
- **Opportunity Discovery**: Search & filter by category, skill, experience level, remote/onsite/hybrid, and paid/unpaid. Demo listings are clearly tagged as `Demo Listing`.
- **AI Recommendation Engine**: Real Scikit-learn `TfidfVectorizer` + `cosine_similarity` ranking with 5-signal score breakdown, matching/missing skills, human-readable reasons, and skill-gap tips.
- **Employer Dashboard**: Create, edit, and delete opportunities (with confirmation dialogs), inspect applicant profiles & portfolios, and update application statuses (`Applied`, `Under Review`, `Shortlisted`, `Accepted`, `Rejected`).
- **Student Portfolio**: Add, edit, and delete project cards with technologies, GitHub links, live demo links, completion dates, and certificates.
- **Trust & Safety**: Clear payment terms and deadlines, automated suspicious-phrase warnings, community opportunity reporting, and explicit `Demo Verified Provider` badges restricted solely to seeded demo providers.

---

## Technologies Used

### Frontend
- **React.js 18** + **Vite**
- **Tailwind CSS**
- **React Router DOM**
- **Lucide React Icons**

### Backend
- **Python 3.10+**
- **FastAPI** & **Uvicorn**
- **Pydantic v2**
- **Werkzeug** (`pbkdf2:sha256` password hashing) + HS256 JWT

### Artificial Intelligence & ML
- **Scikit-learn** (`TfidfVectorizer`, `cosine_similarity`)
- **NumPy / SciPy**

### Database & Abstraction
- **SQLite** with **SQLAlchemy 2.0**
- **`DataStoreProvider` Abstraction Layer** (`backend/app/database.py`) designed for future **MongoDB** or **Firebase Firestore** adapters.

---

## AI Methodology

The recommendation service (`backend/app/services/recommendation.py`) computes a deterministic `0–100` match score for each open opportunity using five transparent signals:

1. **Skill Overlap (40%)**: Case-insensitive and alias-normalized matching (e.g., `ml` → `machine learning`, `reactjs` → `react`) between student skills and `required_skills`, producing explicit `matching_skills` and `missing_skills`.
2. **TF-IDF Cosine Similarity (30%)**: Builds a corpus of the student profile document (skills, interests, education, bio, experience level) and all open opportunity documents (title, category, required skills, description, work mode) using `TfidfVectorizer(stop_words="english", ngram_range=(1, 2))` and computes `cosine_similarity`.
3. **Interest Alignment (15%)**: Matches student career interests against opportunity category, title, and description.
4. **Experience-Level Compatibility (10%)**: Evaluates student experience (`No Experience Required`, `Beginner`, `Fresher`, `Intermediate`) against opportunity requirements.
5. **Availability Compatibility (5%)**: Evaluates student schedule (`Part-time`, `Flexible`, `Weekends`, `Full-time`) against opportunity duration and work mode.

---

## System Architecture

```
+---------------------------------------------------------------+
|                React + Vite + Tailwind Frontend               |
|  Landing | Auth | Discovery | Student Portal | Employer Portal|
+-------------------------------+-------------------------------+
                                | REST API (JSON + Bearer JWT)
                                v
+---------------------------------------------------------------+
|                     FastAPI Application                       |
|  Auth Routes | Student/Employer | Opportunities | Reports     |
|  Portfolio   | Applications     | AI Recommendation Route     |
+---------------+-------------------------------+---------------+
                |                               |
                v                               v
+-------------------------------+   +---------------------------+
| Scikit-learn AI Engine        |   | DataStoreProvider (ABC)   |
| - TfidfVectorizer             |   | - SQLAlchemyDataStore     |
| - cosine_similarity           |   | - MongoDBDataStoreAdapter |
| - Skill gap & explanations    |   | - FirebaseDataStoreAdapter|
+-------------------------------+   +-------------+-------------+
                                                  |
                                                  v
                                    +---------------------------+
                                    | SQLite (firstgig.db)      |
                                    +---------------------------+
```

---

## Project Folder Structure

```text
FirstGig-AI/
├── frontend/
│   ├── public/
│   │   └── _redirects          # SPA rewrite rule for Render Static Site
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── student/
│   │   │   └── employer/
│   │   └── services/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── helpers.py
│   │   │   └── recommendation.py
│   │   ├── auth.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── seed.py
│   ├── tests/
│   │   └── test_api.py
│   └── requirements.txt
├── .env.example
├── .gitignore
├── render.yaml                 # Blueprint for Render Web Service + Static Site
├── RUN-FIRSTGIG.bat            # One-click Windows launcher
└── README.md
```

---

## Installation & Running Locally

### Prerequisites
- **Python 3.10+**
- **Node.js 18+** and **npm**

### Option A: One-Click Launcher (Windows)

After installing dependencies once (Steps 1 & 2 below), double-click `RUN-FIRSTGIG.bat` in the project root to start both the FastAPI backend (`http://127.0.0.1:8000`) and the Vite frontend (`http://localhost:5173`) and open the app in your browser.

### Option B: Manual Setup

#### 1. Environment Configuration (Optional for Local Dev)

Local development works out of the box using SQLite and Vite's `/api` proxy. To customize secrets or origins, copy `.env.example` to `.env` in the repository root:

```bash
cp .env.example .env
# Windows PowerShell:
# Copy-Item .env.example .env
```

#### 2. Backend Setup (FastAPI)

```bash
cd FirstGig-AI/backend
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

- FastAPI server runs at: `http://127.0.0.1:8000`
- Health check: `http://127.0.0.1:8000/api/health`
- Interactive Swagger docs: `http://127.0.0.1:8000/docs`
- SQLite database (`backend/firstgig.db`) and demo seed data are automatically initialized on first startup.

#### 3. Frontend Setup (React + Vite)

```bash
cd FirstGig-AI/frontend
npm install
npm run dev
```

> **Windows PowerShell note:** If `npm` fails with `running scripts is disabled on this system`, run `npm.cmd install` and `npm.cmd run dev` instead.

- Frontend runs at: `http://localhost:5173`
- Vite automatically proxies `/api/*` requests directly to `http://127.0.0.1:8000` (so you do **not** need `VITE_API_URL` set locally).

#### 4. Running Backend Tests & Frontend Build

```bash
# Backend tests (from FirstGig-AI/ or FirstGig-AI/backend/)
cd FirstGig-AI/backend
python -m pytest tests/test_api.py -v

# Frontend production build check
cd ../frontend
npm run build
```

---

## Deploying to Render (and Fixing "Failed to fetch")

If the hosted frontend shows **"Failed to fetch"** during registration or login, it means the browser could not reach the backend API (usually because `VITE_API_URL` was not set on the Static Site, `CORS_ORIGINS` blocked the frontend origin, or the backend service was not deployed/running).

You can deploy both services automatically with the included [`render.yaml`](render.yaml) Blueprint, or configure them manually:

1. **Backend Web Service (`firstgig-ai-backend`)**:
   - **Root Directory**: `backend`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Environment Variables**:
     - `FIRSTGIG_SECRET_KEY`: strong random secret string
     - `CORS_ORIGINS`: `https://firstgig-ai-frontend.onrender.com,http://localhost:5173` (replace with your actual frontend URL, no trailing slash)
2. **Frontend Static Site (`firstgig-ai-frontend`)**:
   - **Root Directory**: `frontend`
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
   - **Environment Variables**:
     - `VITE_API_URL`: `https://<your-backend-service>.onrender.com/api` (must be set **before** building the static site, because Vite embeds `VITE_*` variables at build time)
   - **Rewrite Rule**: `/*` → `/index.html` (`200` Rewrite) — included via `frontend/public/_redirects` and `render.yaml` so refreshing routes like `/register` or `/student/dashboard` does not 404.

---

## API Documentation

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check and active DB backend |
| `POST` | `/api/auth/register/student` | Register a student account |
| `POST` | `/api/auth/register/employer` | Register an employer account |
| `POST` | `/api/auth/login` | Login and obtain JWT Bearer token |
| `GET` | `/api/auth/me` | Get authenticated user profile |
| `GET` / `PUT` | `/api/students/profile` | View or update student profile |
| `GET` | `/api/students/dashboard` | Student KPIs & chart series |
| `GET` | `/api/students/{id}/public-profile` | Employer view of applicant profile & portfolio |
| `GET` / `PUT` | `/api/employers/profile` | View or update employer profile |
| `GET` | `/api/employers/dashboard` | Employer KPIs & applicant funnel charts |
| `GET` / `POST` | `/api/opportunities` | List/filter opportunities or post new listing |
| `GET` / `PUT` / `DELETE` | `/api/opportunities/{id}` | View, edit, or delete an opportunity |
| `GET` | `/api/opportunities/employer/mine` | Employer's own posted opportunities |
| `GET` | `/api/recommendations` | Ranked AI recommendations (`0–100`) for logged-in student |
| `POST` | `/api/recommendations/preview` | Public TF-IDF match preview |
| `POST` | `/api/applications` | Submit an application (prevents duplicates) |
| `GET` | `/api/applications/mine` | Student's submitted applications |
| `GET` | `/api/applications/employer` | Applications for employer's listings |
| `PATCH` | `/api/applications/{id}/status` | Update application status |
| `GET` / `POST` | `/api/portfolio` | List or add student portfolio entries |
| `PUT` / `DELETE` | `/api/portfolio/{id}` | Update or delete portfolio entry |
| `POST` | `/api/reports` | Report a suspicious opportunity listing |

---

## Demo Accounts

All demo accounts share password `Demo@1234` (stored as salted PBKDF2-SHA256 hashes):
- **Demo Student (Python/ML)**: `aarav@student.demo`
- **Demo Student (Frontend/UI)**: `maya@student.demo`
- **Demo Employer**: `elena@novatech.demo`

---

## Future Enhancements

- Implement `MongoDBDataStoreAdapter` or `FirebaseDataStoreAdapter` in `backend/app/database.py` for cloud-hosted multi-region scaling.
- Real-time in-app messaging between students and employers after shortlisting.
- Semantic embedding matching (sentence-transformers) alongside TF-IDF for deeper domain synonyms.
- Automated email/organization domain verification for real employer accounts.
- Resume/PDF export of the student's FirstGig AI portfolio.
