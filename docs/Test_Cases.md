# CareerTrack Automated Test Matrix & QA Report

**Test Framework:** Vitest v1.6.1 + Supertest v7.0.0  
**In-Memory Database:** MongoMemoryServer 6.0.14  
**Date of Execution:** October 20, 2026  
**Total Test Files:** 5 passed (100%)  
**Total Test Cases:** 33 passed (100%)  
**Duration:** 18.85 seconds  

---

## 1. Summary of Test Execution

```
 RUN  v1.6.1 C:/Users/gaumi/Documents/GitHub/CareerTrack/backend

 ✓ tests/applications.test.js  (9 tests) 2615ms
 ✓ tests/jobs.test.js          (10 tests) 2687ms
 ✓ tests/notesAndCsv.test.js   (5 tests) 1650ms
 ✓ tests/stats.test.js         (2 tests) 1113ms
 ✓ tests/auth.test.js          (7 tests) 1594ms

 Test Files  5 passed (5)
      Tests  33 passed (33)
   Duration  18.85s
```

---

## 2. Detailed Test Cases Matrix

### Module 1: Administrator Authentication & Authorization (`tests/auth.test.js`)

| Test ID | Module | Scenario / Description | Inputs / Preconditions | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TC-AUTH-001` | Auth | Valid administrator login | Admin exists in DB. Valid email & password supplied. | Status 200, JWT token returned, user profile returned without password hash. | HTTP 200, `token` present, password excluded. | **PASS** |
| `TC-AUTH-002` | Auth | Invalid password rejection | Valid admin email, incorrect password string. | Status 401 Unauthorized, message indicating invalid credentials. | HTTP 401, message matches `/invalid/i`. | **PASS** |
| `TC-AUTH-003` | Auth | Non-existent admin rejection | Email not registered in database. | Status 401 Unauthorized, message indicating invalid credentials. | HTTP 401, error message returned. | **PASS** |
| `TC-AUTH-004` | Auth | Missing email validation | Request body with password only. | Status 400 Bad Request, validation error identifying missing email. | HTTP 400, field error returned. | **PASS** |
| `TC-AUTH-005` | Auth | Protected route access without token | `GET /api/auth/me` called without `Authorization` header or cookie. | Status 401 Unauthorized, request rejected. | HTTP 401 Unauthorized. | **PASS** |
| `TC-AUTH-006` | Auth | Protected route access with valid JWT | Valid Bearer token attached to `GET /api/auth/me`. | Status 200 OK, returns admin details for session renewal. | HTTP 200 OK, returns admin email. | **PASS** |
| `TC-AUTH-007` | Auth | Administrator logout | `POST /api/auth/logout` called. | Status 200 OK, session cookie cleared. | HTTP 200 OK, cookie cleared. | **PASS** |

---

### Module 2: Job Management & Public Discovery (`tests/jobs.test.js`)

| Test ID | Module | Scenario / Description | Inputs / Preconditions | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TC-JOB-001` | Public Jobs | Filter out draft, closed, and expired jobs | 1 published active job, 1 draft, 1 closed, 1 expired job in DB. | `GET /api/jobs` returns only the 1 published active job. | HTTP 200, data array length 1, draft and closed excluded. | **PASS** |
| `TC-JOB-002` | Public Jobs | Search by title/company/location keyword | Query `?search=Apex` submitted. | Returns only jobs matching title/company/location/skill. | HTTP 200, matches company 'Apex Innovations'. | **PASS** |
| `TC-JOB-003` | Public Jobs | Filter by employment type | Query `?employmentType=Full-time` and `?employmentType=Internship`. | Returns matching counts; returns 0 for non-matching type. | HTTP 200, length 1 for Full-time, 0 for Internship. | **PASS** |
| `TC-JOB-004` | Public Jobs | View individual published job | `GET /api/jobs/:id` with valid published ID. | Status 200 OK, complete job specifications returned. | HTTP 200, full job object returned. | **PASS** |
| `TC-JOB-005` | Public Jobs | Reject access to draft/closed job | `GET /api/jobs/:draftId` called on public endpoint. | Status 404 Not Found (drafts never leaked to public). | HTTP 404 Not Found. | **PASS** |
| `TC-JOB-006` | Admin Jobs | Unauthorized access prevention | `GET /api/admin/jobs` called without authentication. | Status 401 Unauthorized. | HTTP 401 Unauthorized. | **PASS** |
| `TC-JOB-007` | Admin Jobs | Admin lists all jobs | Valid admin token supplied to `GET /api/admin/jobs`. | Status 200 OK, returns all 4 jobs including drafts and closed. | HTTP 200, total count 4 returned. | **PASS** |
| `TC-JOB-008` | Admin Jobs | Create new job posting | Valid job payload with title, company, skills, and salary. | Status 201 Created, persists new job to MongoDB. | HTTP 201 Created, persisted in DB. | **PASS** |
| `TC-JOB-009` | Admin Jobs | Update job status | `PATCH /api/admin/jobs/:id/status` with `status: 'closed'`. | Status 200 OK, job status updated to closed; immediately hidden from public `/api/jobs`. | HTTP 200, status updated, public query returns 0. | **PASS** |
| `TC-JOB-010` | Admin Jobs | Delete or archive job | `DELETE /api/admin/jobs/:id` called by administrator. | Status 200 OK, job safely removed or archived. | HTTP 200 OK, deletion confirmed. | **PASS** |

---

### Module 3: Candidate Application Workflow & Duplicate Prevention (`tests/applications.test.js`)

| Test ID | Module | Scenario / Description | Inputs / Preconditions | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TC-APP-001` | Candidate App | Apply without account | Active published job exists. Candidate submits valid application data. | Status 201 Created, assigned initial status `Submitted`, safe reference returned. | HTTP 201 Created, reference returned, initial status `Submitted`. | **PASS** |
| `TC-APP-002` | Candidate App | Duplicate application prevention | Same candidate email submitted second time for the same job. | Status 409 Conflict, rejected with duplicate warning message. | HTTP 409 Conflict, rejected by compound unique index. | **PASS** |
| `TC-APP-003` | Candidate App | Apply to different jobs with same email | Candidate submits application to Job A, then applies to Job B. | Status 201 Created for both jobs (different `jobId`). | HTTP 201 Created for second job. | **PASS** |
| `TC-APP-004` | Candidate App | Rejection of closed job application | Candidate attempts POST to a closed job. | Status 400 Bad Request with message indicating job is closed. | HTTP 400, rejected with closed message. | **PASS** |
| `TC-APP-005` | Candidate App | Rejection of expired job application | Candidate attempts POST to a job with past deadline. | Status 400 Bad Request with deadline expiration notice. | HTTP 400, rejected with deadline passed notice. | **PASS** |
| `TC-APP-006` | Candidate App | Required field validation | Application submitted without email or required fields. | Status 400 Bad Request with validation errors. | HTTP 400 Bad Request. | **PASS** |
| `TC-APP-007` | Admin App | List applications | `GET /api/admin/applications` called by authenticated recruiter. | Status 200 OK, returns applications with populated job details. | HTTP 200 OK, populated job title present. | **PASS** |
| `TC-APP-008` | Admin App | Status transition workflow | Admin updates application through all 6 guideline statuses sequentially. | Status 200 OK for each of: `Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`. | HTTP 200 for all 6 exact guideline statuses. | **PASS** |
| `TC-APP-009` | Admin App | Reject invalid status values | Admin attempts status update with non-guideline value. | Status 400 Bad Request, rejects custom statuses. | HTTP 400 Bad Request. | **PASS** |

---

### Module 4: Recruitment Notes & CSV Export Security (`tests/notesAndCsv.test.js`)

| Test ID | Module | Scenario / Description | Inputs / Preconditions | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TC-NOTE-001` | Notes | Admin adds confidential note | Valid admin token, application ID, note text. | Status 201 Created, associates note with admin name & timestamp. | HTTP 201 Created, `adminName` recorded. | **PASS** |
| `TC-NOTE-002` | Notes | Admin views application notes | `GET /api/admin/applications/:id/notes` called by recruiter. | Status 200 OK, returns chronological notes list. | HTTP 200 OK, note content retrieved. | **PASS** |
| `TC-NOTE-003` | Notes | Public requests to notes rejected | Unauthenticated GET request to application notes. | Status 401 Unauthorized (recruitment notes are strictly private). | HTTP 401 Unauthorized. | **PASS** |
| `TC-CSV-001` | CSV Export | Export requires admin authorization | Unauthenticated GET to `/api/admin/applications/export/csv`. | Status 401 Unauthorized. | HTTP 401 Unauthorized. | **PASS** |
| `TC-CSV-002` | CSV Export | RFC 4180 CSV export with CSV injection sanitization | Candidate names and text beginning with dangerous formula triggers (`=`, `@`, `+`, `-`). | Valid CSV streamed. Dangerous formula triggers prefixed with `'` to prevent spreadsheet command execution. | HTTP 200, `text/csv` header, formula triggers neutralized (`'=cmd...`, `'@HYPERLINK...`). | **PASS** |

---

### Module 5: Recruitment Dashboard Analytics (`tests/stats.test.js`)

| Test ID | Module | Scenario / Description | Inputs / Preconditions | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|---|
| `TC-STAT-001` | Analytics | Dashboard stats require authentication | Unauthenticated GET to `/api/admin/stats`. | Status 401 Unauthorized. | HTTP 401 Unauthorized. | **PASS** |
| `TC-STAT-002` | Analytics | Calculate real MongoDB metrics | Database populated with 1 active job, 1 draft, 1 closed, 1 expired, and 2 applications. | Status 200 OK: Total jobs: 4, Active: 1, Draft: 1, Closed: 1, Expired: 1, Total applications: 2, complete 6-stage status breakdown. | HTTP 200 OK, exact calculations verified. | **PASS** |

---

## 3. Frontend Quality & Build Verification

| Verification ID | Component / Area | Verification Scenario | Command / Tool | Result | Status |
|---|---|---|---|---|---|
| `VR-FE-001` | Vite Production Build | Bundle all React components, styles, and assets | `npm run build` | `dist/index.html` (1.36 kB), `dist/assets/*.js` (291 kB), 0 errors, 0 warnings. | **PASS** |
| `VR-FE-002` | Module Resolution | Verify all shared constants and utilities exported cleanly | Vite compilation check | All 1,569 modules transformed and resolved. | **PASS** |
| `VR-FE-003` | Client-Side Routing | Deep link and refresh handling | React Router v6 | Configured for `/` and `/admin/*`. | **PASS** |
| `VR-FE-004` | Duplicate UI Handling | Conflict warning displayed on duplicate candidate email | Apply modal state | 409 status mapped to clear warning message. | **PASS** |
| `VR-FE-005` | CSV Browser Download | Direct stream download with RFC 4180 headers | Blob download trigger | File downloads with `careertrack-applications-YYYY-MM-DD.csv`. | **PASS** |
