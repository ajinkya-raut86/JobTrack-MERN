<div align="center">

# 💼 JobTrack

### Track every job application, interview and follow-up in one place.

A full-stack **MERN** job application tracker with a live dashboard, Kanban board, follow-up reminders and an automatic status history.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-FB015B?logo=jsonwebtokens&logoColor=white)

[Features](#-features) · [Screenshots](#-screenshots) · [Architecture](#-architecture) · [Getting started](#-getting-started) · [Testing](#-testing) · [AI development with Code0](#-ai-development-experience)

</div>

## 🌐 Live demo

| | |
|---|---|
| **App** | https://jobtrack-mern-1-mx9v.onrender.com |
| **API health check** | https://jobtrack-mern-e1or.onrender.com/api/health |
| **Demo login** | `demo@jobtrack.test` / `demo1234` |

> The backend runs on Render's free tier, which sleeps after 15 minutes without traffic. The first request can take about a minute, so open the health link first and then the app.

---

## 📑 Table of contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [Screenshots](#-screenshots)
4. [Technologies](#-technologies)
5. [Architecture](#-architecture)
6. [Folder structure](#-folder-structure)
7. [Database schema](#-database-schema)
8. [API documentation](#-api-documentation)
9. [Getting started](#-getting-started)
10. [Testing](#-testing)
11. [AI development experience](#-ai-development-experience)
12. [Deployment](#-deployment)
13. [Known limitations](#-known-limitations)
14. [Future improvements](#-future-improvements)

---

## 🎯 Overview

**Problem.** Job seekers apply to many companies at once, but application details, interview dates, statuses and follow-ups end up scattered across emails, chats and spreadsheets. It is easy to miss an interview or forget to follow up.

**Solution.** JobTrack is one private dashboard where a user records every application, tracks its status, sees upcoming interviews at a glance and gets reminded when a follow-up is due.

**Target users:** college students, fresh graduates and job seekers.

---

## ✨ Features

| Area | What you can do |
|---|---|
| 🔐 **Authentication** | Register, log in and log out. Passwords are hashed with bcrypt, sessions use JWT, routes are protected, duplicate emails are blocked, and every user only ever sees their own data. |
| 📊 **Dashboard** | Live counts per status, a status donut chart, a monthly applications chart, recent applications, upcoming interviews and quick add. Every number comes from MongoDB aggregations. |
| 📝 **Applications (CRUD)** | Add, view, edit and delete applications with 14 fields: company, title, description, location, job type, work mode, date, status, salary, links, recruiter details, interview date and notes. |
| 🔎 **Search, filter, sort** | Search by company or title. Filter by status, job type and work mode. Sort by date, company or interview. Pagination and a one-click "Clear filters". |
| 🗂️ **Kanban board** | Switch the list to a board with one column per status. Drag a card to another column, or use the "Move to" menu. The change is saved at once, and the card moves back if saving fails. |
| 🔔 **Follow-up reminders** | Set a follow-up date (with a "+7 days" shortcut). The dashboard lists what is due today or overdue, each with a **Done** button. Overdue items get a red badge, and a "Needs follow-up" filter shows only those. |
| 🕒 **Status history timeline** | Every status change is recorded automatically with its date and shown as a timeline on the details page. |
| 🎤 **Interview management** | A page of upcoming interviews with company and role details. Reschedule or remove a date in two clicks. |
| 👤 **Profile** | Update name and email, change password, log out. |
| 🧪 **Demo data** | `npm run seed` creates a demo account with 12 realistic applications for testing and screenshots. |
| 🎨 **UI/UX** | Responsive sidebar layout (table on desktop, cards on phones), modal dialogs, loading, empty and error states, and toast notifications. |

---

## 📸 Screenshots

| Login | Dashboard |
|:---:|:---:|
| <img src="docs/screenshots/login.png" alt="Login page" width="100%"> | <img src="docs/screenshots/dashboard.png" alt="Dashboard with stats, charts and follow-ups" width="100%"> |

| Applications (list) |
|:---:|
| <img src="docs/screenshots/application.png" alt="Applications list with filters" width="100%"> |

| Add / edit application | Application details + status timeline |
|:---:|:---:|
| <img src="docs/screenshots/form.png" alt="Add application form" width="100%"> | <img src="docs/screenshots/details.png" alt="Application details with status history" width="100%"> |

| Upcoming interviews | Profile |
|:---:|:---:|
| <img src="docs/screenshots/interviews.png" alt="Interviews page" width="100%"> | <img src="docs/screenshots/profile.png" alt="Profile page" width="100%"> |

---

## 🛠 Technologies

| Layer | Tools |
|---|---|
| **Frontend** | React 18, Vite, JavaScript, React Router DOM, Axios, Tailwind CSS, Lucide React, Recharts |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT (jsonwebtoken), bcryptjs, dotenv, cors, express-validator |
| **Testing** | Jest, Supertest, mongodb-memory-server, Postman / Thunder Client |
| **Tools** | VS Code, **Code0 extension**, MongoDB Compass, MongoDB Community Server, Git and GitHub |

---

## 🏗 Architecture

```mermaid
flowchart LR
    A["React + Vite<br/>localhost:5173"] -->|"Axios + JWT"| B["Express API<br/>localhost:5000"]
    B -->|Mongoose| C[("MongoDB<br/>jobtrack")]
```

**What happens when a user clicks "Add application"** (this flow was traced step by step with Code0, see [Activity 1](#-activity-1-understanding-the-add-application-flow)):

```mermaid
sequenceDiagram
    actor U as User
    participant F as JobForm.jsx
    participant S as jobService.js + api.js
    participant R as jobRoutes.js
    participant C as jobController.js
    participant D as MongoDB

    U->>F: Click "Add application"
    F->>F: Validate fields, build payload
    F->>S: createJob(payload) via AddApplication.jsx
    S->>R: POST /api/jobs with Bearer token
    R->>R: protect (verify JWT) and validators
    R->>C: createJob
    C->>D: Job.create(allowed fields + user id)
    D-->>C: Saved document (status history added by a pre-save hook)
    C-->>F: 201 JSON, then toast and redirect
```

**Design decisions**

- **MVC backend:** routes map URLs to controllers, controllers hold the logic, models define the data.
- **Data isolation:** every job query includes `user: req.user._id`. Another user's job returns 404, so its existence is not revealed.
- **Central error handling:** controllers set a status and throw. One error middleware turns Mongoose, duplicate-key, bad-id and JWT errors into clean JSON.
- **Frontend layers:** pages → components → services (Axios) → API. The auth state lives in a React context and an Axios interceptor logs the user out when a token is rejected.

---

## 📁 Folder structure

```
JobTrack/
├── README.md
├── .gitignore
├── docs/
│   ├── TESTING.md              API and UI test plan with expected results
│   ├── CODE0_ACTIVITIES.md     Code0 prompts and verification worksheet
│   ├── INTERVIEW_GUIDE.md      The project explained in plain English
│   └── screenshots/
├── backend/
│   ├── server.js
│   ├── seed.js                 Demo data (npm run seed)
│   ├── package.json
│   ├── .env.example
│   ├── config/db.js
│   ├── controllers/            auth, job, dashboard, user
│   ├── middleware/             authMiddleware, errorMiddleware, validateMiddleware
│   ├── models/                 User, Job
│   ├── routes/                 auth, jobs, dashboard, users
│   ├── tests/                  Jest + Supertest tests (auth API)
│   └── utils/                  generateToken, asyncHandler, constants, dates
└── frontend/
    ├── index.html, vite.config.js, tailwind.config.js, package.json
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── context/            AuthContext, ToastContext
        ├── services/           api, authService, jobService
        ├── utils/              constants, format
        ├── components/
        │   ├── layout/         Sidebar, Navbar, Layout
        │   ├── dashboard/      StatCard, ApplicationChart, FollowUpReminders,
        │   │                   RecentApplications, UpcomingInterviews
        │   ├── jobs/           JobForm, JobTable, JobCard, JobFilters,
        │   │                   KanbanBoard, StatusTimeline
        │   └── common/         Loader, Modal, ConfirmDialog, StatusBadge,
        │                       FollowUpBadge, EmptyState, ProtectedRoute
        └── pages/              Login, Register, Dashboard, Applications,
                                AddApplication, EditApplication, ApplicationDetails,
                                Interviews, Profile, NotFound
```

---

## 🗄 Database schema

```mermaid
erDiagram
    USER ||--o{ JOB : owns
    USER {
        ObjectId _id PK
        string name
        string email UK
        string password "bcrypt hash, never returned"
    }
    JOB {
        ObjectId _id PK
        ObjectId user FK
        string companyName
        string jobTitle
        string status
        string jobType
        string workMode
        date applicationDate
        date interviewDate
        date followUpDate
        array statusHistory
    }
```

<details>
<summary><b>Full field list for <code>jobs</code></b></summary>

| Field | Type | Notes |
|---|---|---|
| user | ObjectId (ref User) | **owner**, required, indexed |
| companyName | String | required, max 100 |
| jobTitle | String | required, max 100 |
| jobDescription | String | max 5000 |
| location | String | max 100 |
| jobType | String | Full-time, Part-time, Internship, Contract, Freelance |
| workMode | String | On-site, Remote, Hybrid |
| applicationDate | Date | default now |
| status | String | Applied, Shortlisted, Interview Scheduled, Selected, Rejected, Withdrawn |
| salary | String | free text, max 50 |
| companyWebsite / applicationUrl | String | must be an http(s) URL when provided |
| recruiterName / recruiterEmail | String | email validated when provided |
| interviewDate | Date | null when no interview |
| followUpDate | Date | optional reminder, null when none |
| statusHistory | Array | `[{ status, changedAt }]`, filled by a pre-save hook. Clients cannot set it. |
| notes | String | max 2000 |
| createdAt / updatedAt | Date | automatic |

**Indexes:** `{user, status}`, `{user, applicationDate:-1}`, `{user, interviewDate:1}`, `{user, followUpDate:1}`

</details>

---

## 🔌 API documentation

Base URL: `http://localhost:5000/api`. Private routes need the header `Authorization: Bearer <token>`.
Errors always look like `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`.

| Method | Endpoint | Auth | Description | Success |
|---|---|:---:|---|:---:|
| GET | `/api/health` | – | Server and database status | 200 |
| POST | `/api/auth/register` | – | Create account (`name, email, password`) | 201 |
| POST | `/api/auth/login` | – | Log in (`email, password`) | 200 |
| GET | `/api/auth/me` | ✅ | Current user | 200 |
| POST | `/api/jobs` | ✅ | Create application | 201 |
| GET | `/api/jobs` | ✅ | List with search, filters, sorting, pagination | 200 |
| GET | `/api/jobs/:id` | ✅ | One application (includes status history) | 200 |
| PUT | `/api/jobs/:id` | ✅ | Update (partial updates allowed) | 200 |
| DELETE | `/api/jobs/:id` | ✅ | Delete | 200 |
| GET | `/api/dashboard/stats` | ✅ | Stats, charts, recent, upcoming and due follow-ups | 200 |
| PUT | `/api/users/profile` | ✅ | Update name and email | 200 |
| PUT | `/api/users/change-password` | ✅ | Change password | 200 |

<details>
<summary><b><code>GET /api/jobs</code> query parameters and status codes</b></summary>

| Parameter | Meaning |
|---|---|
| `search` | Matches company name or job title (case-insensitive) |
| `status`, `jobType`, `workMode` | Exact filters |
| `sort` | `newest`, `oldest`, `company`, `interview` |
| `page`, `limit` | Pagination (default 1 and 10, max limit 200) |
| `upcoming=true` | Only future interviews |
| `followUp=due` + `today=YYYY-MM-DD` | Follow-ups due today or overdue (open applications only). The browser sends its own local date. |

Response: `{ success, count, total, page, pages, jobs }`

**Status codes:** 200, 201, 400 (validation or invalid id), 401 (missing or bad token, wrong login), 404 (not found or not yours), 409 (duplicate email), 413, 500.

</details>

---

## 🚀 Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18 or newer
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally (MongoDB Compass is optional but useful)
- Git

### 1. Clone

```powershell
git clone https://github.com/ajinkya-raut86/JobTrack-MERN.git
cd JobTrack-MERN
```

### 2. Backend

```powershell
cd backend
npm install
Copy-Item .env.example .env        # macOS/Linux: cp .env.example .env
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Open `backend/.env` and paste the generated string as `JWT_SECRET`.

| Variable | Example | Purpose |
|---|---|---|
| `NODE_ENV` | development | Shows stack traces on 500 errors in development |
| `PORT` | 5000 | API port |
| `MONGO_URI` | mongodb://127.0.0.1:27017/jobtrack | Local MongoDB (no Atlas needed) |
| `JWT_SECRET` | *(long random string)* | Signs tokens. Never commit it. |
| `JWT_EXPIRES_IN` | 7d | Token lifetime |
| `CLIENT_URL` | http://localhost:5173 | Allowed CORS origin |

### 3. Frontend

```powershell
cd ../frontend
npm install
```

### 4. Run

Make sure MongoDB is running (on Windows: `net start MongoDB` in an admin terminal), then use two terminals:

```powershell
# Terminal 1: API on http://localhost:5000
cd backend
npm run dev

# Terminal 2: app on http://localhost:5173
cd frontend
npm run dev
```

| | URL |
|---|---|
| App | http://localhost:5173 |
| API | http://localhost:5000 |
| Health check | http://localhost:5000/api/health |

### 5. Demo data (optional)

```powershell
cd backend
npm run seed          # demo@jobtrack.test / demo1234 with 12 sample applications
npm run seed:clear    # removes the demo user and their applications
```

The seed script only touches the demo account. Dates are relative to today, so the dashboard always looks current.

<details>
<summary><b>Troubleshooting</b></summary>

| Problem | Fix |
|---|---|
| `npm.ps1 cannot be loaded` in PowerShell | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `MongoDB connection error` | Start MongoDB: `net start MongoDB` (admin terminal), or run `mongod` |
| `EADDRINUSE :5000` | Another app uses the port: `netstat -ano \| findstr :5000`, then `taskkill /PID <pid> /F` |
| "Cannot reach the server" in the app | The backend is not running. Check Terminal 1. |
| Logged out after changing `JWT_SECRET` | Expected. Old tokens become invalid, so log in again. |
| Do not run `npm audit fix --force` | It can upgrade Mongoose to a major version this code was not written for. |

</details>

---

## 🧪 Testing

### Manual API and UI tests

The full plan is in **[docs/TESTING.md](docs/TESTING.md)**: Postman / Thunder Client requests with expected responses and status codes, plus a browser checklist.

| Area | What is checked |
|---|---|
| Authentication | Register, duplicate email, login, wrong password, missing and invalid token |
| Job CRUD | Create, read, update, delete, partial updates, clearing dates |
| Search and filters | Company and title search, status, job type, work mode, sorting, pagination |
| **Security** | **A second user cannot read, update or delete another user's job (404)**, invalid ObjectId (400), mass-assignment is ignored, NoSQL injection in query strings (400), `javascript:` URLs rejected |
| Validation | Missing fields, bad enums, bad dates, bad emails, over-long values |
| Dashboard | Statistics compared with MongoDB Compass records |
| New features | Follow-up due logic and date boundary, status history rules, board support, seed data |

### Automated tests

```powershell
cd backend
npm test
```

`backend/tests/auth.test.js` has 9 tests (Jest + Supertest) that run against an **in-memory MongoDB** (`mongodb-memory-server`), so no real database is touched:

- register: success, duplicate email (409), missing fields (400)
- login: success, wrong password (401), unknown user (401)
- `GET /api/auth/me`: no token (401), valid token (200), invalid token (401)

> The first run downloads a MongoDB binary (a few hundred MB), so it can take a few minutes.

---

## 🤖 AI development experience

### How this project was built

The initial project structure and first version of the code were generated with **Claude (Anthropic)** from a written specification. I then ran, tested and extended the application, and used the **Code0 VS Code extension** to understand, refactor, question and test the code. I checked every Code0 result myself instead of accepting it as it was.

The whole codebase is explained in plain English in [docs/INTERVIEW_GUIDE.md](docs/INTERVIEW_GUIDE.md).

### Code0 activities at a glance

| # | Activity | Code0 helped with | What I verified myself | Outcome |
|---|---|---|---|---|
| 1 | [Understanding the add-application flow](#-activity-1-understanding-the-add-application-flow) | A 9-step trace from `JobForm.jsx` to the MongoDB save | Followed the same path in the code and checked the saved document in Compass | Matches the sequence diagram above. Minor gaps noted. |
| 2 | [Refactoring: move `checkValidation` into middleware](#-activity-2-refactoring-the-validation-helper) | Created `validateMiddleware.js` and updated 3 controllers | Searched for leftover references, restarted the API, re-ran validation requests | Helper defined once, behaviour unchanged |
| 3 | [Reviewing timezone handling of the follow-up filter](#-activity-3-timezone-review-of-the-follow-up-filter) | Raised the timezone risk | Read `dates.js`, then tested the day boundary in Postman | Inconclusive answer, no change needed. Verified by me. |
| 4 | [Writing automated auth tests](#-activity-4-automated-auth-tests-with-jest-and-supertest) | Drafted 9 tests, test setup and `package.json` changes | Ran the app and the tests, then found and fixed two bugs in the output | 9 passing tests and a working `npm run dev` |

<details id="-activity-1-understanding-the-add-application-flow">
<summary><b>Activity 1: Understanding the add-application flow</b></summary>

<br>

**Prompt**
> Explain in simple words what happens when I click "Add application" in this project. Go step by step from JobForm.jsx to the MongoDB save, and name the file for each step.

**Files:** `JobForm.jsx`, `AddApplication.jsx`, `jobService.js`, `api.js`, `jobRoutes.js`, `jobController.js`, `Job.js`, `server.js`

**How Code0 helped:** It read about ten files and returned a step-by-step trace: form validation and payload → `createJob()` → Axios attaches the JWT → `POST /api/jobs` → controller → `Job.create` → saved document → response, toast and redirect.

**What I verified**
- Followed each step in the actual files.
- Checked in Compass that the saved document has the `user` field set to my account id.

**What Code0 got wrong or left out**
- Its first pass said `server.js` did not mount the API routes. It then re-read the file and corrected itself.
- It skipped the `protect` middleware and the express-validator rules that run before the controller.
- It pointed to the `statusHistory` field definition, but the entry is written by the pre-save hook in `Job.js`.

**Outcome:** I could explain the whole request path, and the sequence diagram in [Architecture](#-architecture) is based on it, with the missing steps added.

<img src="docs/screenshots/code0-1-flow.png" alt="Code0 explaining the add-application flow" width="100%">

</details>

<details id="-activity-2-refactoring-the-validation-helper">
<summary><b>Activity 2: Refactoring the validation helper</b></summary>

<br>

**Prompt**
> In this backend, checkValidation is defined in authController.js but also used by jobController.js and userController.js. Move it into a new file backend/middleware/validateMiddleware.js and update every import. List every file you change.

**Follow-up prompt**
> Explain this file in simple words, like I am explaining it in an interview.

**Why:** Shared code was living in an unrelated controller, so two controllers imported from `authController.js`.

**How Code0 helped:** It searched every usage, created `backend/middleware/validateMiddleware.js` with the function moved unchanged, updated the imports in `authController.js`, `jobController.js` and `userController.js`, removed the old export, and ran a Node syntax check on the four files.

**What I verified**
- `checkValidation` is now defined once, and the three controllers import it from `../middleware/validateMiddleware`.
- Restarted the API and repeated the validation requests (empty register body → 400 "Name is required", empty job → 400 "Company name is required", valid requests → 201).
- Compared the diff to confirm that no other file changed.

**Notes:** Code0 pointed out one style inconsistency (one file uses `require(...).checkValidation`, the others destructure) and offered to unify it.

**Outcome:** Cleaner structure with identical behaviour.

<img src="docs/screenshots/code0-2-refactor.png" alt="Code0 refactoring checkValidation" width="100%">

</details>

<details id="-activity-3-timezone-review-of-the-follow-up-filter">
<summary><b>Activity 3: Timezone review of the follow-up filter</b></summary>

<br>

**Prompt**
> Look at the followUp "due" filter in this file and at utils/dates.js. Could it give wrong results because of timezones? Give me one example input where it would fail, or tell me it is correct and explain why.

**How Code0 responded:** It did not open `dates.js`. It said it could not confirm whether the filter was timezone-safe and described a hypothetical failure (a UTC server and a New York user) instead of a concrete failing input.

**What I verified myself**
- `endOfDayFromParam` takes the browser's local date (`today=YYYY-MM-DD`) and uses the end of **that** day in UTC.
- Follow-up dates are stored as UTC midnight of the chosen day, so both sides of the comparison use the same calendar day.
- Tested the boundary in Postman: with a follow-up on `2026-12-20`, `GET /api/jobs?followUp=due&today=2026-12-20` includes it and `today=2026-12-19` does not (test 7.5 in [docs/TESTING.md](docs/TESTING.md)).

**Outcome:** No code change was needed. The useful lessons were that Code0 gave a hedged answer instead of inventing a bug, and that I need to give it the file or exact context before asking a code-specific question.

<img src="docs/screenshots/code0-3-timezone.png" alt="Code0 timezone answer" width="100%">

</details>

<details id="-activity-4-automated-auth-tests-with-jest-and-supertest">
<summary><b>Activity 4: Automated auth tests with Jest and Supertest</b></summary>

<br>

**Prompt**
> Write Jest and Supertest tests for the auth API in this backend. Use mongodb-memory-server so no real database is touched. Test: successful register, duplicate email, wrong password, and a request with no token. Tell me which packages to install and what to add to package.json scripts.

**How Code0 helped:** It wrote `backend/tests/auth.test.js` (9 tests) and `backend/tests/setup.js`, added `test` and `test:watch` scripts, the dev dependencies (`jest`, `supertest`, `mongodb-memory-server`) and a Jest config to `package.json`, and changed `server.js` so tests can import the app.

**Tool limit:** Code0's free model reached its daily request limit in the middle of this task, so I finished and corrected the remaining work myself.

**What I verified, and the bugs I found in the generated code**

| # | Problem | How I found it | Fix |
|---|---|---|---|
| 1 | After Code0 rewrote `server.js`, it exported `{ app, startServer }` but **never called `startServer()`**, so `npm run dev` started nothing and the process exited at once. | Ran `npm run dev` and saw no "API running" message and no database connection. | Start only when run directly: `if (require.main === module) { startServer(); }` |
| 2 | The test did `app = require('../server')`, which is an **object**, not the Express app, so Supertest failed with `app.address is not a function`. | Ran the tests. | `const { app } = require('../server');` |
| 3 | The first run downloads a MongoDB binary, which can take longer than Jest's default 5 s hook timeout. | Read the setup code and ran it for the first time. | Pass a longer timeout to `beforeAll`, for example `}, 120000);` |

Also checked that the tests really test something: I temporarily broke the password check and confirmed that a test failed, then restored it.

**Outcome:** 9 passing tests that run without touching my real database, and `npm run dev` works again.

<img src="docs/screenshots/code0-4-tests.png" alt="Code0 generating the tests" width="100%">

</details>

### What I learned about using an AI coding assistant

- **Give it context.** Answers about a specific file were weak until the file was actually read (Activity 3).
- **Run the result.** Generated code looked reasonable but broke `npm run dev` (Activity 4). Syntax checks are not enough.
- **Keep changes small and reviewable.** The refactor (Activity 2) was easy to verify because only four files changed.
- **Verify independently.** Postman, Compass and the running app were my sources of truth, not the assistant's explanation.

---

## ☁️ Deployment

| Part | Service |
|---|---|
| Database | MongoDB Atlas (free M0 cluster) |
| Backend API | Render web service (root `backend`, build `npm install`, start `npm start`) |
| Frontend | Render static site (root `frontend`, build `npm install && npm run build`, publish `dist`, rewrite `/*` to `/index.html`) |

The backend needs `NODE_ENV`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN` and `CLIENT_URL`. The frontend needs `VITE_API_URL`. Secrets are set in the Render dashboard and are never committed.

---

## ⚠️ Known limitations

- The JWT is stored in `localStorage`, which is exposed to XSS. An httpOnly cookie would be safer.
- No refresh tokens, email verification or password reset.
- No rate limiting or security headers (helmet) on the API.
- Automated tests cover the auth API only. Jobs, dashboard and the frontend are tested manually with [docs/TESTING.md](docs/TESTING.md).
- Follow-up reminders appear inside the app only. There are no email or push notifications.
- The free hosting plan puts the API to sleep after 15 minutes of inactivity, so the first request after a pause is slow.
- Salary is free text, so it cannot be sorted or summed.
- Interview times use the browser's timezone, and application dates use UTC.

## 🔮 Future improvements

- httpOnly cookie auth with refresh tokens, `helmet` and `express-rate-limit`.
- Automated tests for jobs, dashboard and the React components.
- Suggested updates from job emails (interview invites and rejections), applied only after the user confirms.
- Email or push notifications for due follow-ups, and calendar (.ics) export for interviews.
- CSV import and export of applications.
- Resume and document attachments per application.

---

## 👤 Author

**Ajinkya Raut** · MCA student, Pune
GitHub: [@ajinkya-raut86](https://github.com/ajinkya-raut86)

Built for the **Frigga Cloud Software Developer Intern** assessment.
