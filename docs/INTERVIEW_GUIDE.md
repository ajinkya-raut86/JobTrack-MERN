# JobTrack: Explain It in Your Interview (Simple English)

## 1. Your 2-minute pitch

"JobTrack is a job application tracker I built with the MERN stack. Job seekers apply to many companies and lose track of statuses and interview dates, so JobTrack gives them one dashboard. A user registers and logs in, adds applications with details like company, role, status, salary and interview date, and sees live statistics and charts on the dashboard.

The frontend is React with Vite and Tailwind. It talks to an Express REST API using Axios. The API stores data in MongoDB through Mongoose. Authentication uses bcrypt to hash passwords and JWT to keep the user logged in. Every job record belongs to one user, so no one can see another user's data. I tested the API with Postman, and checked the dashboard numbers against MongoDB Compass."

## 2. The big picture

```
React (browser)  --HTTP/JSON-->  Express API  --Mongoose-->  MongoDB
   :5173                           :5000                       :27017
```

- **MongoDB** stores data (users and jobs).
- **Express** is the server. It receives requests, checks them, talks to the database, and sends JSON back.
- **React** is what the user sees. It calls the API and shows the data.
- **Node.js** runs JavaScript on the server.

## 3. Backend flow (MVC)

MVC means Model, View, Controller. Here the "View" is the React app.

| Part | Job | Example file |
|---|---|---|
| Model | Shape of the data and its rules | `models/Job.js` |
| Controller | The logic for one action | `controllers/jobController.js` |
| Route | Maps URL + method to a controller | `routes/jobRoutes.js` |
| Middleware | Code that runs before the controller | `middleware/authMiddleware.js` |

**Life of one request**, `GET /api/jobs`:
1. Request arrives at `server.js`.
2. `express.json()` and `cors()` run.
3. `/api/jobs` goes to `jobRoutes.js`.
4. `protect` middleware checks the JWT and finds the user.
5. `getJobs` in `jobController.js` builds a MongoDB filter that always includes `user: req.user._id`.
6. Mongoose queries MongoDB and returns the data.
7. Controller sends JSON.
8. If anything throws an error, `errorMiddleware.js` turns it into a clean JSON error with the right status code.

## 4. Frontend flow

- `main.jsx` starts the app and wraps it with `BrowserRouter`, `ToastProvider` and `AuthProvider`.
- `App.jsx` defines routes. Pages for logged-in users are inside `ProtectedRoute`, which redirects to `/login` if there is no user.
- `Layout.jsx` shows the Sidebar and Navbar and puts the page in the middle (`<Outlet />`).
- Pages call **services** (`jobService.js`), not Axios directly. Services call `api.js`, which is one configured Axios instance.
- A page keeps data in `useState` and loads it in `useEffect`.
- **Context** (`AuthContext`) shares the logged-in user with every component without passing props.

## 5. Authentication and JWT

**Register:** server hashes the password with bcrypt (a one-way hash with salt) and saves the user. The plain password is never stored.

**Login:** server finds the user by email, uses `bcrypt.compare` to check the password, then creates a **JWT**.

**JWT (JSON Web Token)** is a signed string with three parts: header, payload (here the user id), and signature. The server signs it with `JWT_SECRET`. If someone changes the payload, the signature no longer matches, so the server rejects it. It expires after 7 days.

**After login:** the frontend saves the token in `localStorage`. An Axios **request interceptor** adds `Authorization: Bearer <token>` to every request. The `protect` middleware verifies it and puts the user in `req.user`.

**Auto logout:** a response interceptor catches a 401, deletes the token, and fires an event so `AuthContext` clears the user. `ProtectedRoute` then sends them to login.

**Why same error for wrong email and wrong password?** So attackers cannot find out which emails are registered.

## 6. CRUD

| Action | HTTP | Endpoint | Mongoose call |
|---|---|---|---|
| Create | POST | /api/jobs | `Job.create` |
| Read many | GET | /api/jobs | `Job.find(...).sort().skip().limit()` |
| Read one | GET | /api/jobs/:id | `Job.findOne({_id, user})` |
| Update | PUT | /api/jobs/:id | `job.set(...)` then `job.save()` |
| Delete | DELETE | /api/jobs/:id | `job.deleteOne()` |

Every read, update and delete uses `{ _id, user: req.user._id }`. If the job belongs to someone else the result is simply "not found" (404).

## 7. MongoDB and Mongoose

- MongoDB stores **documents** (JSON-like) in **collections**. No fixed tables.
- **Mongoose** adds schemas: field types, required, enums, defaults, and validation.
- `jobs.user` stores the owner's `_id`. This is a reference (a relationship): one user has many jobs.
- **Indexes** like `{user, status}` make lookups faster.
- The dashboard uses **aggregation**: `$match` (this user's jobs) then `$group` by status and count.
- `password` has `select: false`, so it is never returned unless I ask with `.select('+password')`.

## 8. Error handling and validation

- **Validation (express-validator)** checks the request body before the controller runs, for example valid email, allowed status values, URL must start with http/https.
- **Schema validation (Mongoose)** is a second safety net.
- Controllers set `res.status(code)` and `throw new Error(message)`. `asyncHandler` passes the error to the **central error handler**, which sends `{ success:false, message }`.
- It converts special errors: bad ObjectId (400), duplicate email (409), broken JSON (400), JWT errors (401).
- Frontend: `getErrorMessage()` reads the server message; toasts and inline errors show it. Loading, empty and error states stop the UI from breaking.

## 9. Security points I can mention

1. Passwords hashed with bcrypt.
2. JWT signed with a secret from `.env`, never committed.
3. Data isolation: every query includes the owner id.
4. Whitelist of allowed fields, so a client cannot set `user` (mass assignment).
5. Query values must be strings, which blocks NoSQL injection like `?status[$ne]=x`.
6. Search text is regex-escaped.
7. Only http/https URLs allowed (blocks `javascript:` links).
8. Invalid ObjectIds return 400 instead of crashing.
9. 500 errors hide internal details in production.
10. Known gaps (be honest): token in localStorage, no rate limiting, no helmet.

## 9b. The four extra features (good for "what makes your project different?")

**Follow-up reminders.** Each job has an optional `followUpDate`. The dashboard asks the API for open applications whose follow-up date is today or earlier. The browser sends its own local date (`today=2026-12-20`), so "due today" is right in the user's timezone. Finished applications (Selected, Rejected, Withdrawn) are excluded. "Done" simply clears the date.

**Status history timeline.** Each job has a `statusHistory` array. A Mongoose **pre-save hook** adds an entry when a job is created and whenever its `status` changes (`isModified('status')`). Clients cannot send this field, so the history cannot be faked. The details page shows it as a timeline.

**Kanban board.** It is a second view of the same data. Cards are grouped by status. Dragging a card calls the normal `PUT /api/jobs/:id` with the new status. The UI updates first (optimistic update) and moves the card back if the save fails. The "Move to" menu on each card gives the same result without dragging, which also works on phones.

**Seed script.** `npm run seed` creates a demo user and 12 applications with dates relative to today. It only deletes and recreates the demo account (`demo@jobtrack.test`), never other users' data.

## 10. Important files to know well

| File | Why it matters |
|---|---|
| `backend/server.js` | App setup, middleware order, health check |
| `backend/models/Job.js` | The data model |
| `backend/middleware/authMiddleware.js` | `protect`, the JWT check |
| `backend/controllers/jobController.js` | Search, filter, sort, pagination, ownership |
| `backend/controllers/dashboardController.js` | Aggregations |
| `backend/middleware/errorMiddleware.js` | Central error handling |
| `frontend/src/services/api.js` | Axios instance and interceptors |
| `frontend/src/context/AuthContext.jsx` | Login state |
| `frontend/src/components/common/ProtectedRoute.jsx` | Route guard |
| `frontend/src/components/jobs/JobForm.jsx` | Form validation and payload |
| `frontend/src/pages/Applications.jsx` | Filters, debounce, pagination, delete |

## 11. Common interview questions and short answers

**General**
1. *What is the MERN stack?* MongoDB, Express, React, Node.js. All JavaScript, from database to UI.
2. *Why did you build JobTrack?* Job seekers lose track of many applications. One dashboard solves it.
3. *What was the hardest part?* Keep it honest, for example making sure every query is scoped to the user, or the dashboard aggregation.

**Backend**
4. *What is middleware?* A function that runs between the request and the controller and can change the request or stop it, like `protect`.
5. *What is REST?* An API style where URLs are resources and HTTP methods (GET, POST, PUT, DELETE) are the actions.
6. *Why `async/await` and `asyncHandler`?* Database calls are asynchronous. `asyncHandler` catches errors from async code and passes them to the error handler so I do not repeat try/catch everywhere.
7. *What is CORS?* A browser rule that blocks requests to another origin. The backend allows only the frontend origin. In development the Vite proxy avoids it.
8. *What does `express.json()` do?* Parses JSON request bodies into `req.body`.
9. *PUT vs PATCH?* PUT is a full update by definition, PATCH is partial. I used PUT but allow partial bodies.
10. *Why status 404 and not 403 for another user's job?* It does not reveal that the job exists.
11. *Why `select: false` on password?* So it never leaks by accident in a query result.
12. *How does pagination work?* `skip((page-1)*limit)` and `limit(limit)`, plus `countDocuments` for the total.
13. *What is an aggregation pipeline?* Steps that process documents, like `$match` then `$group`, to compute counts.
14. *Why indexes?* They speed up queries that filter or sort by those fields.

**Auth**
15. *bcrypt vs normal hashing?* bcrypt is slow on purpose and adds a salt, which makes brute force hard.
16. *Is a JWT encrypted?* No, it is signed, not encrypted. Anyone can read the payload, so never put secrets in it.
17. *Where do you store the token and what is the risk?* `localStorage`. XSS could steal it. httpOnly cookies are safer. This is in my known limitations.
18. *How do you handle token expiry?* The server returns 401. The interceptor clears the token and the user is sent to login.
19. *Session vs JWT?* Sessions store state on the server. JWT is stateless: the server only verifies the signature.

**React**
20. *What is `useEffect`?* Runs side effects like fetching data after render. The dependency array controls when it re-runs.
21. *What is Context?* A way to share data (like the user) across components without prop drilling.
22. *What is a protected route?* A wrapper that checks login state and redirects if the user is not logged in.
23. *Controlled components?* Inputs whose value lives in React state (`value` and `onChange`). My forms use them.
24. *What is debouncing?* Waiting a short time (400 ms) after typing before calling the API, so I do not send a request on every key press.
25. *How do you avoid showing stale data from slow requests?* In `Applications.jsx` a request counter ignores responses from older requests.
26. *Why Vite?* Fast dev server and builds compared with older tools.
27. *Why Tailwind?* Utility classes make consistent styling quick, with no separate CSS files to manage.

**Extra features**
31. *What is a pre-save hook?* A function Mongoose runs before saving a document. I use it to append to `statusHistory` when the status changes.
32. *What is an optimistic update?* Update the screen immediately, then save in the background, and undo the change if the save fails. I use it for the Kanban drag and drop.
33. *How do you handle timezones for "due today"?* Dates are stored in UTC. The browser sends its local date and the server compares against the end of that day.
34. *Why not email reminders?* They need a background scheduler and an email service. It is listed as a future improvement.
35. *How did you build drag and drop?* With the built-in HTML5 drag and drop events, so there is no extra library. A select menu on each card is the accessible alternative.

**Process**
28. *How did you test?* Postman or Thunder Client for the API (auth, CRUD, filters, isolation, invalid input), the browser for the UI, and Compass to compare dashboard numbers with the database.
29. *How did you use AI tools?* Be truthful. Describe your real Code0 activities from your worksheet: what you asked, what it found, what you verified and changed.
30. *What would you improve?* httpOnly cookies and refresh tokens, rate limiting and helmet, automated tests, deployment.

## 12. Practice drill

Without looking at the code, explain out loud:
1. What happens, step by step, when you click **Log in**.
2. What happens when you open the **Dashboard**.
3. How the server makes sure user A cannot read user B's job.
