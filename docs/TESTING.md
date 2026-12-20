# JobTrack Testing Guide

Use **Postman** or the **Thunder Client** VS Code extension. Start MongoDB and the backend first (`npm run dev` in `backend/`).

## 0. Setup

Create an environment (Postman) or variables (Thunder Client):

| Variable | Value |
|---|---|
| `baseUrl` | `http://localhost:5000/api` |
| `token` | (filled after login) |
| `token2` | (second user, used in isolation tests) |
| `jobId` | (filled after creating a job) |

For private requests add the header: `Authorization: Bearer {{token}}`
For requests with a body set `Content-Type: application/json`.

Tip: in Postman, add this in the **Tests** tab of the login and register requests to store the token automatically:
`pm.environment.set("token", pm.response.json().token);`

Start from a clean database for repeatable results: in MongoDB Compass open `jobtrack`, and drop the `users` and `jobs` collections.

---

## 1. Health check

| # | Request | Expected |
|---|---|---|
| 1.1 | `GET {{baseUrl}}/health` | **200** `{ "success": true, "message": "JobTrack API is running", "database": "connected", ... }` |

---

## 2. Authentication

| # | Test | Request | Expected |
|---|---|---|---|
| 2.1 | Successful registration | `POST /auth/register` `{ "name":"Ajinkya Raut","email":"aj@example.com","password":"secret123" }` | **201**, `success:true`, a `token`, `user` has `_id, name, email` and **no password** |
| 2.2 | Duplicate registration | Repeat 2.1 | **409** `"An account with this email already exists"` |
| 2.3 | Duplicate with different letter case | `"email":"AJ@Example.com"` | **409** (emails are lowercased) |
| 2.4 | Missing fields | `POST /auth/register` `{}` | **400** `"Name is required"` and an `errors` array |
| 2.5 | Invalid email | `{ "name":"Aj","email":"bad","password":"secret123" }` | **400** `"Please provide a valid email address"` |
| 2.6 | Short password | `{ "name":"Aj","email":"x@y.com","password":"123" }` | **400** `"Password must be at least 6 characters"` |
| 2.7 | Successful login | `POST /auth/login` `{ "email":"aj@example.com","password":"secret123" }` | **200**, `token` returned. Save it as `{{token}}` |
| 2.8 | Invalid password | `{ "email":"aj@example.com","password":"wrong" }` | **401** `"Invalid email or password"` |
| 2.9 | Unknown email | `{ "email":"nobody@example.com","password":"secret123" }` | **401** same message (does not reveal which part is wrong) |
| 2.10 | Current user | `GET /auth/me` with token | **200** `user` object |
| 2.11 | No token | `GET /auth/me` without header | **401** `"Not authorized, no token provided"` |
| 2.12 | Bad token | header `Authorization: Bearer abc` | **401** `"Not authorized, invalid token"` |

**Compass check:** open `jobtrack.users`. The password field must be a hash starting with `$2a$` or `$2b$`, never `secret123`.

---

## 3. Job CRUD

| # | Test | Request | Expected |
|---|---|---|---|
| 3.1 | Create (minimum) | `POST /jobs` `{ "companyName":"Frigga Cloud","jobTitle":"Software Developer Intern" }` | **201**, `job.status` = `Applied`, `jobType` = `Full-time`, `workMode` = `On-site`, `interviewDate` = `null`. Save `job._id` as `{{jobId}}` |
| 3.2 | Create (all fields) | see body below | **201** all fields stored |
| 3.3 | Read list | `GET /jobs` | **200** `{ success, count, total, page, pages, jobs }` |
| 3.4 | Read one | `GET /jobs/{{jobId}}` | **200** `job` |
| 3.5 | Update | `PUT /jobs/{{jobId}}` `{ "status":"Shortlisted","notes":"HR called" }` | **200**, other fields unchanged |
| 3.6 | Set interview | `PUT /jobs/{{jobId}}` `{ "status":"Interview Scheduled","interviewDate":"2027-01-10T10:00:00.000Z" }` | **200** `interviewDate` set |
| 3.7 | Clear interview | `PUT /jobs/{{jobId}}` `{ "interviewDate":"" }` | **200** `interviewDate` = `null` |
| 3.8 | Delete | `DELETE /jobs/{{jobId}}` | **200** `"Application deleted successfully"` |
| 3.9 | Read deleted | `GET /jobs/{{jobId}}` | **404** `"Job application not found"` |

Body for 3.2:
```json
{
  "companyName": "Acme Corp",
  "jobTitle": "React Developer",
  "jobDescription": "Build dashboards",
  "location": "Pune",
  "jobType": "Internship",
  "workMode": "Hybrid",
  "applicationDate": "2026-12-15",
  "status": "Applied",
  "salary": "15000/month",
  "companyWebsite": "https://acme.example.com",
  "applicationUrl": "https://acme.example.com/careers/1",
  "recruiterName": "Riya",
  "recruiterEmail": "riya@acme.example.com",
  "interviewDate": "2027-01-05T09:30:00.000Z",
  "notes": "Referred by a friend"
}
```

Before the search tests, create at least 4 jobs, for example: Frigga Cloud / Software Developer Intern (Applied, Internship, Remote), Acme Corp / React Developer (Interview Scheduled, Full-time, Hybrid), Globex / Java Developer (Rejected, Full-time, On-site), Initech / QA Engineer (Selected, Contract, Remote).

---

## 4. Search, filtering and sorting

| # | Test | Request | Expected |
|---|---|---|---|
| 4.1 | Company search | `GET /jobs?search=acme` | only Acme (case-insensitive, partial match) |
| 4.2 | Job title search | `GET /jobs?search=java` | only the Java Developer job |
| 4.3 | Status filter | `GET /jobs?status=Rejected` | only Rejected jobs |
| 4.4 | Job type filter | `GET /jobs?jobType=Internship` | only Internship jobs |
| 4.5 | Work mode filter | `GET /jobs?workMode=Remote` | only Remote jobs |
| 4.6 | Combined | `GET /jobs?status=Applied&workMode=Remote&search=frigga` | only jobs matching all three |
| 4.7 | Sort newest | `GET /jobs?sort=newest` | `applicationDate` descending |
| 4.8 | Sort oldest | `GET /jobs?sort=oldest` | `applicationDate` ascending |
| 4.9 | Sort by company | `GET /jobs?sort=company` | A to Z |
| 4.10 | Pagination | `GET /jobs?limit=2&page=2` | `count` 2 (or fewer), `page` 2, correct `pages` and `total` |
| 4.11 | Upcoming interviews | `GET /jobs?upcoming=true` | only future interviews, not Rejected or Withdrawn, earliest first |
| 4.12 | Search with special characters | `GET /jobs?search=.*` | **200** with 0 results (characters are escaped, not treated as a regex) |
| 4.13 | Invalid filter value | `GET /jobs?status=Foo` | **400** `"Invalid status. Allowed values: ..."` |
| 4.14 | Invalid sort | `GET /jobs?sort=hack` | **400** |

---

## 5. Security

| # | Test | Request | Expected |
|---|---|---|---|
| 5.1 | **User data isolation (list)** | Register user 2 (`b@example.com`), save as `{{token2}}`. `GET /jobs` with token2 | **200**, `total: 0` (user 1's jobs are invisible) |
| 5.2 | **Isolation (read)** | `GET /jobs/{{jobId}}` with token2, where the job belongs to user 1 | **404** (not 403, so existence is not revealed) |
| 5.3 | **Isolation (update)** | `PUT /jobs/{{jobId}}` with token2 | **404**, and the job is unchanged in Compass |
| 5.4 | **Isolation (delete)** | `DELETE /jobs/{{jobId}}` with token2 | **404**, and the job still exists in Compass |
| 5.5 | Invalid ObjectId | `GET /jobs/123` | **400** `"Invalid job id"` |
| 5.6 | Invalid ObjectId on delete | `DELETE /jobs/xyz` | **400** |
| 5.7 | Valid but unknown id | `GET /jobs/64b000000000000000000000` | **404** |
| 5.8 | Mass assignment | `POST /jobs` with `{ "companyName":"X","jobTitle":"Y","user":"<other user id>" }` | **201**, but the job's `user` is **your** id (field ignored) |
| 5.9 | NoSQL injection | `GET /jobs?status[$ne]=Applied` | **400** (query values must be plain strings) |
| 5.10 | `javascript:` URL | `POST /jobs` with `"applicationUrl":"javascript:alert(1)"` | **400** `"... must be a valid URL starting with http:// or https://"` |
| 5.11 | Invalid JSON | send body `{bad` | **400** `"Invalid JSON in request body"` |
| 5.12 | Unknown route | `GET /api/nope` | **404** `"Route not found: GET /api/nope"` |
| 5.13 | Dashboard isolation | `GET /dashboard/stats` with token2 | all zeros |

### Invalid inputs and missing fields

| # | Request body | Expected |
|---|---|---|
| 5.14 | `POST /jobs` `{}` | **400** `"Company name is required"` |
| 5.15 | `{ "companyName":"A" }` | **400** `"Job title is required"` |
| 5.16 | `{ "companyName":"A","jobTitle":"B","status":"Foo" }` | **400** `"Status must be one of: ..."` |
| 5.17 | `{ "companyName":"A","jobTitle":"B","jobType":"Weekend" }` | **400** |
| 5.18 | `{ "companyName":"A","jobTitle":"B","interviewDate":"not-a-date" }` | **400** `"Interview date must be a valid date"` |
| 5.19 | `{ "companyName":"A","jobTitle":"B","recruiterEmail":"x" }` | **400** `"Please provide a valid recruiter email"` |
| 5.20 | `companyName` of 101 characters | **400** `"Company name cannot exceed 100 characters"` |
| 5.21 | `PUT /jobs/{{jobId}}` `{ "companyName":"" }` | **400** `"Company name is required"` |

### Users

| # | Test | Request | Expected |
|---|---|---|---|
| 5.22 | Update profile | `PUT /users/profile` `{ "name":"New Name","email":"aj@example.com" }` | **200** updated `user` |
| 5.23 | Email already taken | `PUT /users/profile` with user 2's email | **409** |
| 5.24 | Wrong current password | `PUT /users/change-password` `{ "currentPassword":"bad","newPassword":"newpass123" }` | **400** `"Current password is incorrect"` |
| 5.25 | Same password | `{ "currentPassword":"secret123","newPassword":"secret123" }` | **400** |
| 5.26 | Successful change | `{ "currentPassword":"secret123","newPassword":"newpass123" }` | **200**. Then logging in with the old password gives **401** and the new one gives **200** |

---

## 6. Dashboard: verify statistics against MongoDB Compass

1. Make sure user 1 has several jobs in different statuses (see the test data in section 3).
2. `GET /dashboard/stats` with token. Note `stats` and `statusChart`.
3. In Compass open `jobtrack.jobs`. Find your user id in the `users` collection (`_id`). Run these filters (replace the id):

```
{ "user": ObjectId("PASTE_USER_ID") }                                   -> count equals stats.total
{ "user": ObjectId("PASTE_USER_ID"), "status": "Applied" }              -> equals stats.applied
{ "user": ObjectId("PASTE_USER_ID"), "status": "Shortlisted" }          -> equals stats.shortlisted
{ "user": ObjectId("PASTE_USER_ID"), "status": "Interview Scheduled" }  -> equals stats.interviewScheduled
{ "user": ObjectId("PASTE_USER_ID"), "status": "Selected" }             -> equals stats.selected
{ "user": ObjectId("PASTE_USER_ID"), "status": "Rejected" }             -> equals stats.rejected
{ "user": ObjectId("PASTE_USER_ID"), "status": "Withdrawn" }            -> equals stats.withdrawn
```

4. **monthlyApplications:** the last 6 months with zero-filled gaps. Compare a month with a Compass filter on `applicationDate` (for example `{ "user": ObjectId("..."), "applicationDate": { "$gte": ISODate("2026-12-01"), "$lt": ISODate("2027-01-01") } }`).
5. **upcomingInterviews:** must equal jobs with `interviewDate` in the future and status not Rejected or Withdrawn, sorted by date, maximum 5.
6. **Live update test:** change a job's status in the UI, reload the dashboard and confirm the matching counts moved. Delete a job and confirm `total` drops by one.
7. All numbers must match. If any differ, note which one and send me the details.

---

## 7. New features: follow-ups, status history, board, demo data

Use a job id saved as `{{jobId}}` and `{{token}}` as before.

### Follow-up reminders

| # | Test | Request | Expected |
|---|---|---|---|
| 7.1 | Set a follow-up | `PUT /jobs/{{jobId}}` `{ "followUpDate":"2026-12-18" }` (a past date) | **200**, `job.followUpDate` set |
| 7.2 | Invalid date | `PUT /jobs/{{jobId}}` `{ "followUpDate":"not-a-date" }` | **400** `"Follow-up date must be a valid date"` |
| 7.3 | Clear it | `PUT /jobs/{{jobId}}` `{ "followUpDate":"" }` | **200**, `followUpDate` = `null` |
| 7.4 | Due list | `GET /jobs?followUp=due&today=2026-12-20` | only open applications with a follow-up date on or before 2026-12-20, earliest first |
| 7.5 | Date boundary | Set follow-up `2026-12-20`, then `GET /jobs?followUp=due&today=2026-12-20` and again with `today=2026-12-19` | included on the 20th, **not** included on the 19th |
| 7.6 | Closed applications are excluded | Set status `Rejected` on a job that has a follow-up date, then repeat 7.4 | that job is not listed |
| 7.7 | Invalid value | `GET /jobs?followUp=all` | **400** |
| 7.8 | Dashboard | `GET /dashboard/stats?today=2026-12-20` | `stats.followUpsDue` equals the count from 7.4, and `followUps` holds up to 5 of them |
| 7.9 | Isolation | `GET /dashboard/stats` with `token2` | `followUpsDue` is 0 |

### Status history

| # | Test | Request | Expected |
|---|---|---|---|
| 7.10 | First entry | Create a job, then `GET /jobs/{{id}}` | `statusHistory` has 1 entry: `Applied` at the application date |
| 7.11 | Status change adds an entry | `PUT /jobs/{{id}}` `{ "status":"Shortlisted" }`, then GET | 2 entries, the last one is `Shortlisted` with the current time |
| 7.12 | Other edits add nothing | `PUT` `{ "notes":"hello" }`, then GET | still 2 entries |
| 7.13 | Same status again adds nothing | `PUT` `{ "status":"Shortlisted" }`, then GET | still 2 entries |
| 7.14 | Cannot be forged | `PUT` `{ "statusHistory":[{ "status":"Selected" }] }`, then GET | history unchanged (field ignored) |
| 7.15 | Not in the list | `GET /jobs` | jobs have no `statusHistory` field |

### Board support and sorting

| # | Test | Request | Expected |
|---|---|---|---|
| 7.16 | Larger page size | `GET /jobs?limit=500` | **200**, `count` at most 200 (limit capped) |
| 7.17 | Sort by interview | `GET /jobs?sort=interview` | only applications that have an interview date, earliest first |

### Demo data

| # | Test | Command | Expected |
|---|---|---|---|
| 7.18 | Seed | `npm run seed` in `backend/` | "Created 12 demo applications" and the login details |
| 7.19 | Log in as demo | `POST /auth/login` `{ "email":"demo@jobtrack.test","password":"demo1234" }` | **200**. Dashboard shows total 12, interviews 3, selected 1, rejected 2, and 4 follow-ups due (overdue or due today) |
| 7.20 | Re-run | `npm run seed` again | still exactly 12 applications for the demo user (old ones replaced) |
| 7.21 | Isolation | Your own account's applications | unchanged by the seed |
| 7.22 | Clear | `npm run seed:clear` | demo user and their applications are gone |

**Compass check for follow-ups:** `{ "user": ObjectId("PASTE_USER_ID"), "followUpDate": { "$lte": ISODate("2026-12-20T23:59:59.999Z") }, "status": { "$nin": ["Selected","Rejected","Withdrawn"] } }` must return the same count as `stats.followUpsDue`.

---

## 8. UI test checklist (browser, http://localhost:5173)

- [ ] Visiting `/dashboard` while logged out redirects to `/login`.
- [ ] Register with mismatched passwords shows an inline error; a valid registration lands on the dashboard.
- [ ] Wrong password on login shows an error message; correct login works.
- [ ] Refreshing the page keeps you logged in; Log out returns to login and `/dashboard` is blocked again.
- [ ] Dashboard cards, both charts, recent applications and upcoming interviews show real data.
- [ ] Add application: empty submit shows "Company name is required"; a valid submit adds it and shows a success toast.
- [ ] Search, each filter, sort and **Clear filters** work; pagination appears with more than 10 jobs.
- [ ] View details, Edit (fields are prefilled) and Delete (confirmation dialog) work.
- [ ] Interviews page: Reschedule changes the date; Remove clears it.
- [ ] Profile: update name and email, change password (wrong current password shows an error).
- [ ] Narrow the browser window to a phone width: sidebar becomes a menu button, the table becomes cards.
- [ ] Stop the backend: pages show "Cannot reach the server" with a retry button instead of crashing.
- [ ] Unknown URL such as `/abc` shows the 404 page.
- [ ] Add an application with a follow-up date set to yesterday (use the date picker). The dashboard "Follow-ups due" card lists it as overdue; **Done** removes it.
- [ ] "+7 days" and "Clear" next to the follow-up field work.
- [ ] Applications page: tick "Needs follow-up" to see only due items. The dashboard "View all" link opens the page with the filter already on.
- [ ] Open an application, change its status twice in Edit, and check the "Status history" timeline gained two entries.
- [ ] Switch to **Board**: cards are in the right columns. Drag a card to another column and reload the page: the new status stays. Use a card's "Move to" menu as well.
- [ ] With the backend stopped, move a card: it jumps back and an error toast appears.
- [ ] Reload: the app remembers whether you were in List or Board view.
