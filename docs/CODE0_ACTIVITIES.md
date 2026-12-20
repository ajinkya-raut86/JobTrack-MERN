# Code0 Activity Worksheet

The Frigga Cloud assessment asks for genuine use of the **Code0 VS Code extension**.

**Honesty rule:** I cannot see or run Code0 for you. Use the prompts below as starting points, run them yourself in VS Code, and then write down what really happened. Record only real results. If Code0 gave a weak, wrong or irrelevant answer, say so: an honest note about a rejected suggestion is more convincing than a made-up success.

Do 3 to 5 activities. Copy the "Record" block for each one into this file and into the table in `README.md` (section 14).

How to work through each activity:
1. Open the file(s) listed in VS Code.
2. Open Code0 and paste the prompt (adjust it if Code0's interface works differently).
3. Read the answer critically. Do not apply anything you do not understand.
4. Verify independently using the steps given.
5. Fill in the record.

---

## Activity 1: Project architecture review

**Files to inspect:** `backend/server.js`, `backend/routes/*.js`, `backend/controllers/*.js`, `backend/middleware/*.js`

**Exact Code0 prompt:**
```
Review the architecture of this Express + Mongoose backend. Look at server.js, the routes, controllers and middleware. Tell me: (1) does it follow MVC cleanly, (2) is the middleware order in server.js correct, (3) are there any responsibilities in the wrong layer, and (4) the 3 most valuable improvements. Do not rewrite the code; list findings with file names and line references.
```

**What Code0 should help with:** spotting structure problems, wrong middleware order, duplicated logic, naming inconsistencies.

**How to verify independently:**
- For each finding, open the file and confirm the issue really exists.
- Check middleware order yourself: body parser and CORS must come before routes; `notFound` and `errorHandler` must come last.
- Trace one request by hand: `POST /api/jobs` -> `jobRoutes` -> `protect` -> validators -> `createJob`.

**Record (fill in after doing it):**
```
Date:
Prompt used (if changed):
What Code0 reported:
Findings I confirmed as real:
Findings I rejected and why:
What I changed (file + change), or "no change":
How I verified the result:
```

---

## Activity 2: React dashboard component review

**Files to inspect:** `frontend/src/pages/Dashboard.jsx`, `frontend/src/components/dashboard/ApplicationChart.jsx`, `StatCard.jsx`, `RecentApplications.jsx`

**Exact Code0 prompt:**
```
Review these React components for a job-tracking dashboard. Check: (1) loading, error and empty states, (2) useEffect and useCallback dependencies, (3) unnecessary re-renders, (4) accessibility problems (labels, button names, colour only information), (5) Recharts usage. Give a short list of concrete issues with the exact line and a suggested fix for each.
```

**What Code0 should help with:** hook dependency mistakes, accessibility gaps (for example charts that rely on colour only), missing states.

**How to verify independently:**
- Run the app and test the states yourself: stop the backend to see the error state; use a new account to see empty states.
- Open React DevTools (Profiler) or add a temporary `console.log` in a component to check re-render claims.
- Run `npm run build` in `frontend/` after any change. It must still succeed.

**Record:**
```
Date:
What Code0 reported:
Findings I confirmed (and how I reproduced them):
Findings that were wrong or not worth changing:
What I changed:
Build and manual check result:
```

---

## Activity 3: Express API review

**Files to inspect:** `backend/controllers/jobController.js`, `backend/routes/jobRoutes.js`

**Exact Code0 prompt:**
```
Review jobController.js for correctness and API quality. Check: (1) HTTP status codes, (2) input validation completeness, (3) whether every query is scoped to the logged-in user, (4) pagination edge cases (page 0, limit 1000, page beyond the last), (5) error handling for async code. List real bugs first, then optional improvements. Quote the exact code for every issue.
```

**What Code0 should help with:** edge cases in pagination and filtering, missing validation, status code choices.

**How to verify independently:**
- Reproduce each claimed bug in Postman or Thunder Client using `docs/TESTING.md` (section 4 and 5). For example: `GET /api/jobs?page=0&limit=1000`.
- Confirm the user-scoping claim by running the isolation tests 5.1 to 5.4.
- If Code0 suggests a change, apply it, then re-run the affected tests.

**Record:**
```
Date:
What Code0 reported:
Issues I reproduced with Postman (request + result):
Issues I could not reproduce:
What I changed:
Tests re-run after the change and result:
```

---

## Activity 4: MongoDB debugging (queries and indexes)

**Files to inspect:** `backend/controllers/dashboardController.js`, `backend/models/Job.js`

**Exact Code0 prompt:**
```
Look at the aggregation pipelines in dashboardController.js and the indexes in models/Job.js. (1) Is each pipeline correct for per-user statistics? (2) Do the declared indexes support these queries? (3) Are there timezone problems in the monthly grouping? (4) Suggest how I can prove index usage in MongoDB Compass. Explain in simple terms.
```

**What Code0 should help with:** reasoning about `$match` + `$group`, index usage, UTC vs local month boundaries.

**How to verify independently:**
- In MongoDB Compass open `jobtrack.jobs` -> **Explain Plan** tab with the filter `{ "user": ObjectId("YOUR_ID"), "status": "Applied" }`. Look for `IXSCAN` (index used) versus `COLLSCAN` (full scan). With very few documents MongoDB may still choose a scan; that is normal, so note it.
- Compare dashboard numbers with Compass counts (`docs/TESTING.md`, section 6).
- Insert a job dated on the last day of a month, late evening, and check which month it is counted in.

**Record:**
```
Date:
What Code0 reported:
Explain Plan result I saw (IXSCAN / COLLSCAN, docs examined):
Did the dashboard numbers match Compass? (yes/no, details):
What I changed:
```

---

## Activity 5: Security and validation review

**Files to inspect:** `backend/middleware/authMiddleware.js`, `backend/controllers/authController.js`, `backend/middleware/errorMiddleware.js`, `backend/models/User.js`

**Exact Code0 prompt:**
```
Do a security review of this authentication code. Check: (1) password hashing and storage, (2) JWT creation and verification, (3) user enumeration through error messages, (4) token expiry handling, (5) information leaking in error responses, (6) missing protections such as rate limiting or security headers. Rate each finding High, Medium or Low and say whether it is a real risk for a local student project.
```

**What Code0 should help with:** auth edge cases, leaking details, missing hardening.

**How to verify independently:**
- Compass: confirm stored passwords are bcrypt hashes.
- Postman: run auth tests 2.8, 2.9 (same message for wrong email and wrong password), 2.11, 2.12.
- Set `JWT_EXPIRES_IN=10s` in `.env`, restart, log in, wait, and confirm the API returns 401 "Session expired".
- Treat missing rate limiting and `localStorage` token storage as known limitations (they are already listed in the README).

**Record:**
```
Date:
What Code0 reported (with severity):
Findings I confirmed:
Findings I judged not relevant, and why:
What I changed:
How I verified:
```

---

## Evidence checklist for the submission

- [ ] Screenshot of each Code0 conversation (prompt and answer).
- [ ] The README table (section 14) filled with real entries only.
- [ ] A one-line summary you can say in the interview, for example: "I used Code0 to review my API; it flagged X, I reproduced it in Postman, fixed it, and re-ran the tests."
