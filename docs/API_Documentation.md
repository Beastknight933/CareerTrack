# CareerTrack REST API Documentation

**Version:** 1.0.0  
**Base URL:** `/api`  
**Architecture:** RESTful over HTTP/HTTPS  
**Data Format:** JSON (`application/json`) / CSV (`text/csv; charset=utf-8`)

---

## 1. Authentication & Security Headers

### Authentication Types
- **Public Endpoints:** No authentication required. Public job listings and candidate application submissions are accessible without an account.
- **Administrative Endpoints:** Require valid JWT authentication.
  - Header: `Authorization: Bearer <jwt-token>`
  - Cookie: `token=<jwt-token>` (HttpOnly, Secure in production)

### Standard Response Envelope
All JSON responses follow a standardized structure:

#### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { ... },
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5,
    "hasNext": true,
    "hasPrev": false
  }
}
```

#### Error Response
```json
{
  "success": false,
  "message": "Human-readable error description",
  "errors": [
    {
      "field": "candidateEmail",
      "message": "Please provide a valid email address",
      "value": "invalid-email"
    }
  ]
}
```

---

## 2. API Endpoints Overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | System health check and environment status |
| `POST` | `/api/auth/login` | Public (Rate Limited) | Authenticate administrator and receive JWT |
| `GET` | `/api/auth/me` | Admin | Retrieve authenticated administrator profile |
| `POST` | `/api/auth/logout` | Public | Invalidate administrator cookie session |
| `GET` | `/api/jobs` | Public | Search, filter, and paginate published active jobs |
| `GET` | `/api/jobs/:id` | Public | Fetch individual published job posting details |
| `POST` | `/api/applications` | Public (Rate Limited) | Submit candidate application without login |
| `GET` | `/api/admin/jobs` | Admin | Search, filter, and paginate all job records (including drafts) |
| `POST` | `/api/admin/jobs` | Admin | Create a new job opening |
| `GET` | `/api/admin/jobs/:id` | Admin | Fetch detailed job record with application metrics |
| `PUT` | `/api/admin/jobs/:id` | Admin | Update job opening specifications |
| `PATCH` | `/api/admin/jobs/:id/status` | Admin | Change job status (`published`, `draft`, `closed`, `archived`) |
| `DELETE` | `/api/admin/jobs/:id` | Admin | Soft-archive or delete job posting |
| `GET` | `/api/admin/applications` | Admin | List, filter, sort, and paginate candidate applications |
| `GET` | `/api/admin/applications/:id` | Admin | View complete candidate application with notes |
| `PATCH` | `/api/admin/applications/:id/status` | Admin | Update application to one of 6 guideline statuses |
| `GET` | `/api/admin/applications/export/csv` | Admin | Export filtered candidate records to RFC 4180 CSV |
| `GET` | `/api/admin/applications/:id/notes` | Admin | Retrieve private internal recruitment notes |
| `POST` | `/api/admin/applications/:id/notes` | Admin | Add confidential recruitment note to application |
| `PUT` | `/api/admin/applications/notes/:noteId` | Admin | Edit an existing recruitment note |
| `DELETE` | `/api/admin/applications/notes/:noteId` | Admin | Delete a recruitment note |
| `GET` | `/api/admin/stats` | Admin | Calculate recruitment pipeline metrics and job counts |

---

## 3. Detailed Endpoint Specifications

### Health Check

#### `GET /api/health`
- **Purpose:** Verifies backend connectivity and runtime mode.
- **Access:** Public
- **Response (200 OK):**
```json
{
  "status": "ok",
  "service": "CareerTrack API",
  "environment": "production",
  "timestamp": "2026-10-20T11:24:00.000Z"
}
```

---

### Authentication Module

#### `POST /api/auth/login`
- **Purpose:** Verifies administrator credentials, issues signed JWT token, and sets HttpOnly cookie.
- **Access:** Public (Rate limited to 10 attempts per 15 minutes).
- **Request Headers:** `Content-Type: application/json`
- **Request Body:**
```json
{
  "email": "admin@careertrack.local",
  "password": "AdminSecurePassword123!"
}
```
- **Validation Rules:**
  - `email`: Required, valid email format, normalized.
  - `password`: Required string.
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": {
      "id": "6714a90f12c34a0012345678",
      "name": "System Administrator",
      "email": "admin@careertrack.local",
      "role": "superadmin",
      "lastLogin": "2026-10-20T11:24:00.000Z"
    }
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Validation failure on input fields.
  - `401 Unauthorized`: Invalid email or incorrect password.
  - `403 Forbidden`: Administrator account deactivated.
  - `429 Too Many Requests`: Rate limit exceeded.

#### `GET /api/auth/me`
- **Purpose:** Returns the profile of the currently authenticated administrator.
- **Access:** Admin only (`requireAdmin` middleware).
- **Request Headers:** `Authorization: Bearer <token>`
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Authenticated admin profile retrieved",
  "data": {
    "admin": {
      "id": "6714a90f12c34a0012345678",
      "name": "System Administrator",
      "email": "admin@careertrack.local",
      "role": "superadmin",
      "lastLogin": "2026-10-20T11:24:00.000Z",
      "createdAt": "2026-10-15T09:00:00.000Z"
    }
  }
}
```
- **Error Responses:**
  - `401 Unauthorized`: Token missing, malformed, or expired.

#### `POST /api/auth/logout`
- **Purpose:** Clears session cookie on client.
- **Access:** Public
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Public Job Portal Endpoints

#### `GET /api/jobs`
- **Purpose:** Retrieves published, non-archived jobs with active deadlines. Excludes drafts, closed positions, and expired postings.
- **Access:** Public
- **Query Parameters:**
  - `search` (string, optional): Search keyword matched against `title`, `company`, `location`, or `requiredSkills`.
  - `employmentType` (string, optional): Filter by `Full-time`, `Part-time`, `Contract`, `Internship`, `Remote`.
  - `experienceLevel` (string, optional): Filter by `Entry Level`, `Mid Level`, `Senior Level`, `Lead / Executive`.
  - `location` (string, optional): Location substring filter.
  - `sort` (string, optional): `newest` (default), `oldest`, `title_asc`, `title_desc`, `salary_high`, `salary_low`.
  - `page` (number, default: 1): Page number.
  - `limit` (number, default: 10, max: 50): Items per page.
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Jobs retrieved successfully",
  "data": [
    {
      "_id": "6714b1a234f9a10023456789",
      "title": "Senior Full Stack Engineer (MERN)",
      "company": "Veloce Labs",
      "location": "San Francisco, CA (Hybrid)",
      "employmentType": "Full-time",
      "experienceLevel": "Senior Level",
      "salaryRange": {
        "min": 145000,
        "max": 180000,
        "currency": "USD",
        "isDisclosed": true
      },
      "responsibilities": ["Design and architect REST APIs", "Build React UI"],
      "qualifications": ["5+ years experience", "Proficiency in MERN stack"],
      "requiredSkills": ["React", "Node.js", "Express", "MongoDB"],
      "benefits": ["401(k) matching", "Health insurance"],
      "status": "published",
      "deadline": "2026-11-20T00:00:00.000Z",
      "postedAt": "2026-10-18T10:00:00.000Z",
      "isAcceptingApplications": true
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNext": false,
    "hasPrev": false
  }
}
```

#### `GET /api/jobs/:id`
- **Purpose:** Retrieves full details for a specific published job opening.
- **Access:** Public
- **URL Parameters:** `id` (24-character hexadecimal MongoDB ObjectId).
- **Success Response (200 OK):** Complete job object.
- **Error Responses:**
  - `400 Bad Request`: Malformed ObjectId.
  - `404 Not Found`: Job does not exist, is in draft status, or is closed/archived.

---

### Candidate Application Submission

#### `POST /api/applications`
- **Purpose:** Allows a candidate to apply for a published job opening without creating an account.
- **Access:** Public (Rate limited to 30 submissions per 15 minutes per IP).
- **Request Body:**
```json
{
  "jobId": "6714b1a234f9a10023456789",
  "candidateName": "Jane Doe",
  "candidateEmail": "jane.doe@example.com",
  "candidatePhone": "+1 (555) 234-5678",
  "educationalQualifications": "B.S. in Computer Science, Stanford University (2021)",
  "experience": "4 years of full stack web development using React and Node.js.",
  "technicalSkills": ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
  "coverLetter": "I am excited to submit my application for this role. I have extensive experience in building scalable MERN applications."
}
```
- **Validation Rules:**
  - `jobId`: Required, valid MongoDB ObjectId.
  - `candidateName`: Required string, 2-100 characters.
  - `candidateEmail`: Required, valid RFC 5322 email format, normalized to lowercase.
  - `candidatePhone`: Required string, 7-25 characters, valid phone format.
  - `educationalQualifications`: Required string, max 500 characters.
  - `experience`: Required string, max 1500 characters.
  - `technicalSkills`: Required array of non-empty strings (or comma-separated string).
  - `coverLetter`: Required string, 20-4000 characters.
- **Business Logic Enforced:**
  1. Verifies that the referenced job exists.
  2. Verifies that the job `status === 'published'` and `isArchived === false`.
  3. Verifies that the application deadline has not expired (`deadline >= now`).
  4. Enforces duplicate prevention via database query and compound unique index `{ jobId: 1, candidateEmail: 1 }`.
  5. Assigns initial status: `"Submitted"`.
- **Success Response (201 Created):**
```json
{
  "success": true,
  "message": "Application submitted successfully! Your application reference has been generated.",
  "data": {
    "applicationId": "6714c3d456a78b0034567890",
    "jobId": "6714b1a234f9a10023456789",
    "jobTitle": "Senior Full Stack Engineer (MERN)",
    "company": "Veloce Labs",
    "candidateName": "Jane Doe",
    "candidateEmail": "jane.doe@example.com",
    "appliedAt": "2026-10-20T11:24:00.000Z",
    "status": "Submitted"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: Field validation error, job not accepting applications, or deadline passed.
  - `404 Not Found`: Referenced job ID does not exist.
  - `409 Conflict`: Duplicate application for this job with this email address.

---

### Administrative Job Management

#### `GET /api/admin/jobs`
- **Purpose:** Lists all jobs (including drafts, closed, and archived) with application counts.
- **Access:** Admin only.
- **Query Parameters:** `search`, `status` (`all`, `published`, `draft`, `closed`, `archived`), `employmentType`, `experienceLevel`, `page`, `limit`.

#### `POST /api/admin/jobs`
- **Purpose:** Creates a new job posting.
- **Access:** Admin only.
- **Request Body:** Complete job specification including `title`, `company`, `location`, `employmentType`, `experienceLevel`, `salaryRange`, `responsibilities`, `qualifications`, `requiredSkills`, `status` (`draft` or `published`), `deadline`.
- **Success Response (201 Created):** Created job document.

#### `GET /api/admin/jobs/:id`
- **Purpose:** Retrieves job record with `applicationCount` and `isPastDeadline` flags.
- **Access:** Admin only.

#### `PUT /api/admin/jobs/:id`
- **Purpose:** Updates an existing job record.
- **Access:** Admin only.

#### `PATCH /api/admin/jobs/:id/status`
- **Purpose:** Updates publication state (`draft`, `published`, `closed`, `archived`).
- **Access:** Admin only.
- **Request Body:** `{ "status": "closed" }`

#### `DELETE /api/admin/jobs/:id`
- **Purpose:** Safely removes job. If candidate applications exist, performs soft-archival (`isArchived: true`, `status: 'archived'`) to preserve recruitment records. If zero applications exist, permanently removes the document.
- **Access:** Admin only.

---

### Administrative Application Management

#### `GET /api/admin/applications`
- **Purpose:** Lists candidate applications with populated job details, status badges, and pagination.
- **Access:** Admin only.
- **Query Parameters:**
  - `jobId` (ObjectId, optional): Filter by associated job.
  - `status` (string, optional): One of the 6 guideline statuses (`Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
  - `search` (string, optional): Candidate name or email search.
  - `startDate` / `endDate` (ISO8601 date strings, optional): Applied date range.
  - `page` (number, default: 1), `limit` (number, default: 10).

#### `GET /api/admin/applications/:id`
- **Purpose:** Retrieves full candidate submission, cover letter, and associated confidential recruitment notes.
- **Access:** Admin only.

#### `PATCH /api/admin/applications/:id/status`
- **Purpose:** Updates the candidate's recruitment stage.
- **Access:** Admin only.
- **Request Body:**
```json
{
  "status": "Shortlisted"
}
```
- **Validation:** Must be one of the exact 6 formal guideline statuses.

#### `GET /api/admin/applications/export/csv`
- **Purpose:** Streams an RFC 4180 compliant CSV file of candidate applications matching the active filters.
- **Access:** Admin only.
- **Security Protections:**
  - **Formula Injection Mitigation:** Fields beginning with `=`, `+`, `-`, `@`, `\t`, `\r`, or `%` are automatically prefixed with `'` to neutralize executable spreadsheet commands in Microsoft Excel, LibreOffice Calc, and Google Sheets.
  - Internal recruitment notes are excluded by default to maintain candidate confidentiality.
- **Response Headers:**
  - `Content-Type: text/csv; charset=utf-8`
  - `Content-Disposition: attachment; filename="careertrack-applications-YYYY-MM-DD.csv"`

---

### Internal Recruitment Notes

#### `GET /api/admin/applications/:id/notes`
- **Purpose:** Retrieves all confidential recruitment notes attached to an application.
- **Access:** Admin only.

#### `POST /api/admin/applications/:id/notes`
- **Purpose:** Appends an evaluation note with the author administrator's name and timestamp.
- **Access:** Admin only.
- **Request Body:** `{ "content": "Screening completed. Highly recommended." }`
- **Success Response (201 Created):** Created note document.

#### `PUT /api/admin/applications/notes/:noteId`
- **Purpose:** Updates existing note text.
- **Access:** Admin only.

#### `DELETE /api/admin/applications/notes/:noteId`
- **Purpose:** Deletes a recruitment note.
- **Access:** Admin only.

---

### Dashboard Analytics

#### `GET /api/admin/stats`
- **Purpose:** Aggregates real-time metrics calculated from MongoDB collections.
- **Access:** Admin only.
- **Success Response (200 OK):**
```json
{
  "success": true,
  "message": "Recruitment dashboard statistics retrieved",
  "data": {
    "jobs": {
      "total": 4,
      "active": 2,
      "draft": 1,
      "closed": 1,
      "expired": 0,
      "archived": 0
    },
    "applications": {
      "total": 7,
      "statusBreakdown": {
        "Submitted": 2,
        "Under Review": 1,
        "Shortlisted": 1,
        "Interview Scheduled": 1,
        "Selected": 1,
        "Rejected": 1
      }
    },
    "recentApplications": [ ... ]
  }
}
```
