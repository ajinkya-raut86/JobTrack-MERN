# JobTrack-MERN

A full-stack **Job Application Tracking System** built with the MERN stack (MongoDB, Express, React, Node.js).
JobTrack gives job seekers one dashboard to manage applications, interview dates, statuses and follow-ups.

> Built for the Frigga Cloud Software Developer Intern assessment.

---

## 1. Problem Statement

Job seekers apply to many companies at once, but application details, interview dates, statuses and follow-ups end up scattered across emails, chats and spreadsheets. It is easy to miss an interview or forget which company said what.

JobTrack provides one centralized, private dashboard to record every application, track its status and see upcoming interviews at a glance.

**Target users:** college students, fresh graduates and job seekers.

## 2. Features

- **Authentication:** register, login, logout, bcrypt password hashing, JWT, protected routes, duplicate-email prevention, per-user data isolation.
- **Dashboard:** total and per-status counts, status chart, monthly applications chart, recent applications, upcoming interviews, quick add. All numbers come from MongoDB aggregations.
- **Application CRUD:** add, view list, view details, edit, delete (14 fields including salary, recruiter, interview date, notes).
- **Search, filter and sort:** company/title search, status/job type/work mode filters, sort by date/company/interview, clear filters, pagination.
- **Interview management:** upcoming interviews page, reschedule, remove interview date.
- **Follow-up reminders:** set a follow-up date on any application (with a "+7 days" shortcut). A "Follow-ups due" card on the dashboard lists what is due today or overdue, each with a **Done** button. Overdue items are highlighted in the list, and a "Needs follow-up" filter shows only those.
- **Status history timeline:** every status change is recorded automatically with its date and shown as a timeline on the application details page.
- **Kanban board view:** switch the Applications page between List and Board. Drag cards between status columns, or use the "Move to" menu on each card. Changes are saved at once and the card moves back if saving fails.
- **Demo data:** `npm run seed` loads a demo account with 12 realistic applications (all statuses, upcoming interviews, overdue and due follow-ups) for screenshots and testing.
- **Profile:** update name/email, change password, logout.
- **UI:** responsive sidebar layout, tables on desktop and cards on mobile, modal dialogs, loading, empty and error states, toast notifications.

## 3. Technologies

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, JavaScript, React Router DOM, Axios, Tailwind CSS, Lucide React, Recharts |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT (jsonwebtoken), bcryptjs, dotenv, cors, express-validator |
| Tools | VS Code, Code0 extension, MongoDB Compass, MongoDB Community Server, Postman / Thunder Client, Git and GitHub |

## 4. Architecture

```
 Browser (React + Vite, :5173)
   |  pages -> components -> services (Axios) 
   |  JWT saved in localStorage, sent as "Authorization: Bearer <token>"
   v
 Vite dev proxy: /api  ->  http://127.0.0.1:5000
   v
 Express API (:5000)
   routes -> middleware (protect, validators) -> controllers -> Mongoose models
   errorMiddleware (central JSON errors)
   v
 MongoDB (:27017)  database "jobtrack"  collections: users, jobs
```

Request flow example (add an application):
`JobForm -> jobService.createJob -> POST /api/jobs -> protect (verify JWT) -> validators -> jobController.createJob -> Job.create({..., user: req.user._id}) -> 201 JSON -> toast + redirect`.

## 5. Folder Structure

```
JobTrack/
├── README.md
├── .gitignore
├── docs/
│   ├── TESTING.md              API + UI test plan with expected results
│   ├── CODE0_ACTIVITIES.md     Code0 activity worksheet
│   ├── INTERVIEW_GUIDE.md      Project explained in simple English
│   └── screenshots/
├── backend/
│   ├── server.js
│   ├── seed.js                 demo data (npm run seed)
│   ├── package.json
│   ├── .env.example
│   ├── config/db.js
│   ├── controllers/  authController, jobController, dashboardController, userController
│   ├── middleware/   authMiddleware, errorMiddleware
│   ├── models/       User, Job
│   ├── routes/       authRoutes, jobRoutes, dashboardRoutes, userRoutes
│   └── utils/        generateToken, asyncHandler, constants, dates
└── frontend/
    ├── index.html, vite.config.js, tailwind.config.js, postcss.config.js, package.json
    └── src/
        ├── main.jsx, App.jsx, index.css
        ├── context/      AuthContext, ToastContext
        ├── services/     api, authService, jobService
        ├── utils/        constants, format
        ├── components/
        │   ├── layout/     Sidebar, Navbar, Layout
        │   ├── dashboard/  StatCard, ApplicationChart, FollowUpReminders, RecentApplications, UpcomingInterviews
        │   ├── jobs/       JobForm, JobTable, JobCard, JobFilters, KanbanBoard, StatusTimeline
        │   └── common/     Loader, Modal, ConfirmDialog, StatusBadge, FollowUpBadge, EmptyState, ProtectedRoute
        └── pages/        Login, Register, Dashboard, Applications, AddApplication,
                          EditApplication, ApplicationDetails, Interviews, Profile, NotFound
```

## 6. Database Schema

### users
| Field | Type | Notes |
|---|---|---|
| _id | ObjectId | |
| name | String | required, 2-50 chars |
| email | String | required, unique, lowercase, valid format |
| password | String | bcrypt hash, `select: false` (never returned) |
| createdAt / updatedAt | Date | automatic |

### jobs
| Field | Type | Notes |
|---|---|---|
| _id | ObjectId | |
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
| companyWebsite / applicationUrl | String | must be http(s) URL when provided |
| recruiterName / recruiterEmail | String | email validated when provided |
| interviewDate | Date | null when no interview |
| followUpDate | Date | optional reminder date, null when none |
| statusHistory | Array | `[{ status, changedAt }]`, filled automatically on create and on every status change (clients cannot set it) |
| notes | String | max 2000 |
| createdAt / updatedAt | Date | automatic |

Indexes: `{user, status}`, `{user, applicationDate:-1}`, `{user, interviewDate:1}`, `{user, followUpDate:1}`.
Relationship: one User has many Jobs (`jobs.user -> users._id`).

## 7. API Documentation

Base URL: `http://localhost:5000/api`. Private routes need the header `Authorization: Bearer <token>`.
Errors always look like `{ "success": false, "message": "...", "errors": [{ "field", "message" }] }`.

| Method | Endpoint | Auth | Description | Success |
|---|---|---|---|---|
| GET | /api/health | No | Server and database status | 200 |
| POST | /api/auth/register | No | Create account. Body: `name, email, password` | 201 |
| POST | /api/auth/login | No | Log in. Body: `email, password` | 200 |
| GET | /api/auth/me | Yes | Current user | 200 |
| POST | /api/jobs | Yes | Create application | 201 |
| GET | /api/jobs | Yes | List with search/filter/sort/pagination | 200 |
| GET | /api/jobs/:id | Yes | One application | 200 |
| PUT | /api/jobs/:id | Yes | Update (partial updates allowed) | 200 |
| DELETE | /api/jobs/:id | Yes | Delete | 200 |
| GET | /api/dashboard/stats | Yes | Statistics, chart data, recent, upcoming and due follow-ups. Optional `?today=YYYY-MM-DD` | 200 |
| PUT | /api/users/profile | Yes | Body: `name, email` | 200 |
| PUT | /api/users/change-password | Yes | Body: `currentPassword, newPassword` | 200 |

**GET /api/jobs query parameters:** `search`, `status`, `jobType`, `workMode`, `sort` (`newest`, `oldest`, `company`, `interview`), `page` (default 1), `limit` (default 10, max 200; the board view loads up to 200), `upcoming=true` (future interviews only), `followUp=due` (follow-up due today or overdue, open applications only) with `today=YYYY-MM-DD` (the browser's local date). `sort=interview` returns only applications that have an interview. The list does not include `statusHistory`; `GET /api/jobs/:id` does.
Response: `{ success, count, total, page, pages, jobs }`.

**Status codes used:** 200, 201, 400 (validation / invalid id), 401 (missing or bad token, wrong login), 404 (not found or not yours), 409 (duplicate email), 413, 500.

## 8. Installation

Requirements: Node.js 18+, MongoDB Community Server running locally, Git.

```powershell
# 1. Backend
cd C:\Users\ASHU1234\JobTrack\backend
npm install
Copy-Item .env.example .env
# open .env and set JWT_SECRET to a long random string. Generate one with:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

# 2. Frontend
cd C:\Users\ASHU1234\JobTrack\frontend
npm install
```

## 9. Environment Configuration

`backend/.env`

| Variable | Example | Purpose |
|---|---|---|
| NODE_ENV | development | development shows stack traces on 500 errors |
| PORT | 5000 | API port |
| MONGO_URI | mongodb://127.0.0.1:27017/jobtrack | Local MongoDB |
| JWT_SECRET | (long random string) | Signs tokens. Never commit it |
| JWT_EXPIRES_IN | 7d | Token lifetime |
| CLIENT_URL | http://localhost:5173 | Allowed CORS origin |

`frontend/.env` is optional (`VITE_API_URL`). By default the Vite proxy forwards `/api` to the backend.

## 10. Run Instructions

Make sure MongoDB is running (`Get-Service MongoDB`; start it with `net start MongoDB` in an admin terminal).

```powershell
# Terminal 1 - backend
cd C:\Users\ASHU1234\JobTrack\backend
npm run dev

# Terminal 2 - frontend
cd C:\Users\ASHU1234\JobTrack\frontend
npm run dev
```

- App: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

### Demo data (optional)

```powershell
cd C:\Users\ASHU1234\JobTrack\backend
npm run seed          # creates demo@jobtrack.test / demo1234 with 12 sample applications
npm run seed:clear    # removes the demo user and their applications
```

The seed script only touches the demo account. Running it again resets the demo data. Dates are relative to today, so the dashboard always looks current.
### Troubleshooting

| Problem | Fix |
|---|---|
| `npm.ps1 cannot be loaded` in PowerShell | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| `MongoDB connection error` / ECONNREFUSED | Start MongoDB: `net start MongoDB`, or run `mongod` |
| `EADDRINUSE :5000` | Another app uses the port: `netstat -ano \| findstr :5000`, then `taskkill /PID <pid> /F` |
| Frontend shows "Cannot reach the server" | Backend is not running or crashed. Check Terminal 1 |
| Logged out after restart of backend with new `JWT_SECRET` | Expected. Old tokens become invalid. Log in again |

## 11. Screenshots

Add your own screenshots to `docs/screenshots/` after running the app, then reference them here.

| Page | File |
|---|---|
| Login | `docs/screenshots/login.png` |
| Dashboard | `docs/screenshots/dashboard.png` |
| Applications list with filters | `docs/screenshots/applications.png` |
| Add / edit application form | `docs/screenshots/form.png` |
| Interviews | `docs/screenshots/interviews.png` |
| Profile | `docs/screenshots/profile.png` |

<!-- Example: ![Dashboard](docs/screenshots/dashboard.png) -->

## 12. Testing

The full test plan (Postman / Thunder Client requests, expected responses and status codes, security checks and the dashboard-vs-Compass check) is in **[docs/TESTING.md](docs/TESTING.md)**.

Areas covered: authentication, job CRUD, search and filtering, user data isolation, invalid ObjectId, invalid inputs, missing fields, dashboard accuracy.

## 13. Code0 AI Development Experience

This project was developed with AI assistance. Code0 (VS Code extension) was used to review parts of the code. The activities below must describe **only what I actually did**; the worksheet with prompts and verification steps is in **[docs/CODE0_ACTIVITIES.md](docs/CODE0_ACTIVITIES.md)**.

### 14. Code0 Development Activities (update with real results)

> Replace each "TO FILL" line after completing the activity. Delete any activity you did not do. Do not record anything that did not happen.

| # | Activity | Files reviewed | Date done | What Code0 suggested | What I changed / decided | How I verified |
|---|---|---|---|---|---|---|
| 1 | Project architecture review | `backend/server.js`, `routes/`, `controllers/` | TO FILL | TO FILL | TO FILL | TO FILL |
| 2 | React dashboard component review | `pages/Dashboard.jsx`, `ApplicationChart.jsx` | TO FILL | TO FILL | TO FILL | TO FILL |
| 3 | Express API review | `controllers/jobController.js` | TO FILL | TO FILL | TO FILL | TO FILL |
| 4 | MongoDB query / index review | `controllers/dashboardController.js`, `models/Job.js` | TO FILL | TO FILL | TO FILL | TO FILL |
| 5 | Security and validation review | `middleware/authMiddleware.js`, `authController.js`, `errorMiddleware.js` | TO FILL | TO FILL | TO FILL | TO FILL |

## 15. Known Limitations

- JWT is stored in `localStorage`, which is exposed to XSS. An httpOnly cookie would be safer.
- No refresh tokens, email verification or password reset.
- No rate limiting or security headers (helmet) on the API.
- Follow-up reminders are shown inside the app only. There are no email or push notifications.
- No automated test suite in the repository (testing is manual through Postman and the UI).
- The "upcoming interviews" view lists future interviews only; past interviews are visible on each application.
- Salary is free text, so it cannot be sorted or summed.
- Dates use the browser's timezone for interviews and UTC for application dates.

## 16. Future Improvements

- httpOnly cookie auth with refresh tokens, `helmet` and `express-rate-limit`.
- Password reset by email and email verification.
- Automated tests (Jest + Supertest for the API, Vitest + Testing Library for the UI).
- Email or push notifications for due follow-ups, and calendar (.ics) export for interviews.
- Response-rate insights, for example average days from applying to the first reply.
- Resume and document attachments per application.
- CSV export and import.
- Deployment (Render/Railway for the API, Vercel/Netlify for the UI, MongoDB Atlas).

## License

For educational and assessment use.
