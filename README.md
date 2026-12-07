# BMSathi — Your Campus Companion

**Making Campus Life Smarter and Easier.**

BMSathi is an AI-powered campus assistance platform built with the **MERN stack + dual-LLM RAG (Gemini + Groq)** for students, faculty, and staff of **B.M.S. College of Engineering (BMSCE)**, Bengaluru. It brings interactive Platinum Jubilee (PJ) Block floor plans, an intelligent campus chatbot, live Notice Board announcements, academic calendars, curriculum/elective guides, faculty timetables & directories, scholarships, and student clubs into a single responsive web application.

---

## Core Features

1. **Sathi AI Campus Assistant (`/sathi`)**
   - Dual-provider RAG pipeline using **Google Gemini** (`@google/genai`) for query understanding/rewriting and **Groq** (`groq-sdk`) for fast grounded answer synthesis (with automatic fallback).
   - Retrieves answers across MongoDB collections (`calendar`, `clubs`, `courses`, `elective_options`, `scholarships`, `faculty`, `navigation`, `notes_links`, `web_knowledge`) and synced official pages from `https://bmsce.ac.in/`.
   - Supports multi-turn persistent conversation history (`ChatSession`) for signed-in users and deep-links directly to matching rooms on the interactive PJ Block floor plan (`mapHighlights`).

2. **Interactive Campus & PJ Block Floor Maps (`/map`)**
   - Live embedded Google Map centered on BMSCE campus with Light/Dark viewing mode.
   - Interactive **8-floor B. S. Narayan Platinum Jubilee Academic Block** vector map (`Ground`, `First + Terrace`, `Second`, `Third`, `Fourth`, `Fifth`, `Sixth`, `Seventh`), derived from real architectural plans (`server/data/fire-escape-plan.html`).
   - Instant room/staff/facility search, hover tooltips, clickable room inspection, and deep-linking from Sathi AI and Faculty pages.

3. **Notice Board & Home Dashboard (`/`)**
   - Live **Notice Board** next to the hero logo displaying admin-published announcements, college notices, and highlights from `GET /api/notices` and `web_knowledge`.
   - Quick-access Bento modules for Academics, Faculty, Campus Map, Scholarships, Clubs, and Sathi AI.

4. **Academics Hub (`/academics`)**
   - Browse BMSCE courses, **NEP/OBE elective options & specializations**, direct study **Notes** repositories, and the **2026–27 Academic Calendar** with holidays and exam dates highlighted.
   - Built-in **SGPA / CGPA Calculator** aligned with BMSCE credit schemes.

5. **Faculty Directory & Timetables (`/faculty`)**
   - Search 190+ faculty members by name, department, designation, or subject, with matched `@bmsce.ac.in` contact emails and interactive weekly timetable modals.

6. **Scholarships & Clubs (`/scholarships`, `/clubs`)**
   - Curated financial aid & scholarship tracker (highlighting opportunities closing soon) and searchable student club directory.

7. **BMSCE Authentication & Admin Portal (`/login`, `/admin`)**
   - Domain-restricted authentication enforcing `@bmsce.ac.in` email addresses, `bcryptjs` password hashing, and signed JWT tokens.
   - Role-based access control (`student` and `admin` roles, gated on registration via `ADMIN_INVITE_CODE`).
   - Full Admin Portal (`/admin`) supporting live CRUD across Calendar, Clubs, Courses, Notes, Scholarships, Faculty, PJ Block floor rooms, Notice Board announcements, User role management, and on-demand `https://bmsce.ac.in/` web-knowledge sync.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite 8, React Router DOM 7, Framer Motion 14, Lucide React, Custom CSS Architecture |
| **Backend** | Node.js, Express 5, Mongoose 9, CORS, dotenv |
| **AI & RAG** | `@google/genai` (Gemini query analysis + fallback), `groq-sdk` (Groq LLM synthesis), `cheerio` (`bmsce.ac.in` crawler) |
| **Data & Ingestion** | `xlsx` (Excel workbook parser), architectural HTML parser (`navigationBuilder.js`), in-memory + local JSON cache fallback (`dataCache.js`) |
| **Auth & Security** | `bcryptjs`, `jsonwebtoken` (JWT Bearer auth + `@bmsce.ac.in` domain validation) |

---

## Project Structure

```text
bmsathi/
├── .gitignore
├── PROJECT_CHANGES_AND_ARCHITECTURE.md   # Detailed zip-to-final diff & technical report
├── README.md
├── client/                               # React + Vite frontend
│   ├── public/campus.jpg                 # BMSCE PJ Block campus backdrop
│   ├── vite.config.js                    # Dev server & /api proxy to localhost:5000
│   └── src/
│       ├── components/                   # Navbar, Layout, Modal, FloorPlan, Icons, etc.
│       ├── context/AuthContext.jsx       # JWT auth session & role context
│       ├── hooks/useAsync.js             # Instant cache-first + async data hook
│       ├── pages/                        # Home, Academics, Faculty, CampusMap, Scholarships, Clubs, Chatbot, Login, Admin
│       ├── services/                     # api.js, data.js (memCache), sathi.js
│       └── styles/                       # global.css, pages.css, refine.css
└── server/                               # Express + MongoDB + AI backend
    ├── .env.example                      # Required environment variable template
    ├── server.js                         # App bootstrap, route mounting, DB connect & cache warmup
    ├── importData.js                     # Standalone CLI script to seed MongoDB collections
    ├── config/db.js                      # Atlas connection with fast fallback handling
    ├── data/                             # Excel sheets, faculty JSON, PJ Block HTML, dataBuilders.js, navigationBuilder.js
    ├── middleware/auth.js                # requireAuth, optionalAuth, requireAdmin
    ├── models/                           # User.js, ChatSession.js
    ├── routes/                           # auth, navigation, faculty, chat, data (+ admin CRUD)
    └── services/                         # aiService.js, webKnowledgeService.js, seedService.js, dataCache.js
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB Atlas** cluster (or local MongoDB URI)
- **Google Gemini API Key** & **Groq API Key**

### 1. Clone the repository
```bash
git clone https://github.com/harshitha-711/BMSathi.git
cd BMSathi
```

### 2. Configure Backend Environment
```bash
cd server
npm install
cp .env.example .env
```
Update `server/.env` with your own credentials (never commit `.env`):
- `PORT=5000`
- `MONGO_URI` — MongoDB connection string
- `GEMINI_API_KEY` — Google Gemini API key
- `GROQ_API_KEY` — Groq API key
- `GEMINI_MODEL` — e.g. `gemini-2.5-flash`
- `GROQ_MODEL` — e.g. `llama-3.3-70b-versatile`
- `JWT_SECRET` — Strong random string for signing auth tokens
- `ADMIN_INVITE_CODE` — Invite code required when registering an admin account

### 3. Seed the Database & Start the Server
```bash
# Optional explicit re-seed (server also auto-seeds empty collections on startup)
node importData.js

# Start backend on port 5000
npm start
```

### 4. Start the Frontend Client
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
The Vite dev server proxies `/api/*` requests directly to `http://localhost:5000`.

---

## API Overview

| Prefix | Highlights |
| :--- | :--- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PATCH /me`, admin `GET /users`, `PATCH /users/:id/role` |
| `/api/navigation` | `GET /` (all 8 floors), `GET /search?q=`, `GET /:floorKey`, admin room `POST`/`PUT`/`DELETE` |
| `/api/faculty` | `GET /search?q=`, `GET /:id/timetable` |
| `/api/chat` | `POST /` (RAG chat + `mapHighlights`), `GET /sessions`, `GET /sessions/:id`, `DELETE /sessions/:id` |
| `/api` | `GET` `/calendar`, `/clubs`, `/courses`, `/notes`, `/notices`, `/scholarships`, `/faculty`; admin `GET /admin/stats`, `POST /knowledge/sync`, `/knowledge/note`, and CRUD `POST`/`PUT`/`DELETE` on editable collections |

