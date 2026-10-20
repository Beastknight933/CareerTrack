# Comprehensive Project Report: CareerTrack

---

## 1. Title Page

**Project Title:** CareerTrack: Full-Stack Recruitment Management & Public Job Portal  
**Program:** Full Stack Web Development / MERN Stack Major Engineering Program  
**Submission Date:** October 2026  
**Author / Engineering Team:** Candidate Full-Stack Software Engineer  
**Academic / Viva Track:** Advanced Web Application Engineering & Cloud Deployment  

---

## 2. Abstract

**CareerTrack** is an enterprise-grade recruitment portal and applicant tracking system designed to eliminate friction in job applications while providing talent acquisition teams with real-time candidate pipeline operations. Developed on the MERN stack (MongoDB, Express.js, React.js, Node.js) with Vite, modern Tailwind CSS, and REST architecture, CareerTrack features two primary experiences: a public job portal allowing candidates to explore opportunities and apply directly without creating an account, and a secured recruiter administration console featuring analytics, job lifecycle controls, candidate evaluations, confidential recruitment notes, and spreadsheet-injection-safe CSV exports. 

In adherence to formal project guidelines, the application strictly excludes third-party resume file storage and paid SMS OTP verification. Instead, it prioritizes database-enforced duplicate application prevention, rigorous server-side validation, salted bcrypt credential security, RFC 4180 CSV generation with formula injection sanitization, and automated integration testing.

---

## 3. Introduction & Problem Statement

Modern job search platforms often present significant friction for job seekers by mandating multi-step account registration, social logins, and extensive profiling before an initial application can even be submitted. This high barrier to entry results in elevated drop-off rates and incomplete candidate funnels. Simultaneously, small to mid-sized talent teams frequently struggle with fragmented spreadsheets, lacking a centralized, secure interface to track applicant status across distinct recruitment stages, capture private internal evaluations, and aggregate pipeline analytics.

**CareerTrack** resolves these challenges by decoupling the candidate experience from user registration, allowing job seekers to browse verified openings and submit their credentials seamlessly. Simultaneously, the platform equips recruiters with a protected, token-authenticated administration workspace to orchestrate the entire hiring lifecycle from a single centralized dashboard.

---

## 4. Objectives & Scope

### Primary Objectives
1. **Frictionless Candidate Experience:** Enable public visitors to search, filter, paginate, and apply to published job openings without registering an account.
2. **Robust Administrator Authentication:** Secure recruiter endpoints using salted password hashing, JSON Web Tokens (JWT), HttpOnly cookie fallbacks, and brute-force rate limiting.
3. **Database-Enforced Duplicate Prevention:** Ensure candidate email uniqueness per job posting using MongoDB compound unique indexes.
4. **Official 6-Stage Application Pipeline:** Maintain a standardized candidate lifecycle across the database, REST API, admin interface, and CSV exports:
   - `Submitted`
   - `Under Review`
   - `Shortlisted`
   - `Interview Scheduled`
   - `Selected`
   - `Rejected`
5. **Confidential Recruitment Commentary:** Provide private, timestamped internal notes linked to candidate applications, visible exclusively to authorized recruiters.
6. **Secure Data Export:** Enable RFC 4180-compliant CSV downloads with spreadsheet formula injection protection.
7. **Cloud & Serverless Deployment Readiness:** Design a unified Vercel-compatible topology with persistent MongoDB Atlas database integration.

### Explicit Scope Exclusions (As Mandated by Faculty Guidelines)
1. **Resume File Uploads:** Third-party storage integrations (AWS S3, Cloudinary, Multer disk storage) are explicitly excluded to keep the deployment lightweight and free of storage dependencies.
2. **SMS OTP Verification:** Paid SMS provider dependencies (Twilio, AWS SNS) are excluded in favor of secure email normalization and recruiter authentication.

---

## 5. Functional & Non-Functional Requirements

### Functional Requirements
- **FR-01 (Public Job Discovery):** Browse active published openings with faceted filtering (employment type, experience level, location) and sorting (date, salary, title).
- **FR-02 (Application Submission):** Collect candidate name, email, phone, qualifications, experience, skills, and cover letter directly from eligible job postings.
- **FR-03 (Availability Verification):** Automatically reject applications to draft, closed, archived, or deadline-expired jobs at both client and server layers.
- **FR-04 (Duplicate Prevention):** Prevent a candidate from submitting multiple applications to the same job with the same email address.
- **FR-05 (Recruiter Authentication):** Authenticate administrators with encrypted passwords and protect administrative routes against unauthorized access.
- **FR-06 (Job CRUD & Lifecycle):** Create, edit, publish, unpublish, close, and archive job postings with application referential integrity safeguards.
- **FR-07 (Pipeline Management):** Transition candidate applications across the 6 formal guideline statuses.
- **FR-08 (Confidential Notes):** Author, display, edit, and delete internal evaluation notes attached to candidate records.
- **FR-09 (CSV Export):** Export filtered candidate records with CSV injection neutralization.
- **FR-10 (Pipeline Analytics):** Provide real-time database-calculated counts of total jobs, active jobs, drafts, closed jobs, expired jobs, and stage distributions.

### Non-Functional Requirements
- **NFR-01 (Security):** Strict password hashing (bcrypt, 10 rounds), helmet HTTP security headers, CORS origin whitelisting, input sanitization, and brute-force protection.
- **NFR-02 (Performance):** Sub-100ms API response times backed by indexed MongoDB collections.
- **NFR-03 (Reliability & Concurrency):** Atomicity guaranteed via database-level compound unique indexes.
- **NFR-04 (Usability & Design):** Fully responsive, accessible interface built with Tailwind CSS, clear visual hierarchies, and loading/error states.
- **NFR-05 (Maintainability):** Modular architecture separating routes, controllers, models, validators, and reusable React components.

---

## 6. Technology Stack & Architectural Decision

| Tier | Technology | Justification |
|---|---|---|
| **Frontend Framework** | React.js 18 | Declarative component model, stateful hooks, virtual DOM performance. |
| **Frontend Build Tool** | Vite 5 | Instant Hot Module Replacement (HMR) and optimized Rollup production bundles. |
| **Styling** | Tailwind CSS 3 | Utility-first, responsive, accessible design system with minimal bundle footprint. |
| **Icons** | Lucide React | Lightweight, consistent iconography. |
| **Backend Runtime** | Node.js (v20+ / v22) | Non-blocking event-driven I/O model ideal for RESTful JSON APIs. |
| **Backend Framework** | Express.js 4 | Industry-standard modular routing, middleware architecture, and security integration. |
| **Database** | MongoDB & Mongoose 8 | Document-oriented flexibility, schema validation, compound indexing, and serverless pooling. |
| **Security & Auth** | bcryptjs & jsonwebtoken | Established cryptographic hashing and signed stateless authorization tokens. |
| **Quality Assurance** | Vitest & Supertest | High-speed unit and integration testing against real MongoDB in-memory instances. |
| **Deployment Target** | Vercel & MongoDB Atlas | Serverless function API compatibility paired with hosted database resilience. |

---

## 7. System Architecture & Data Flow

### Architecture Overview

```mermaid
graph TD
    subgraph Client Layer
        Browser[User Browser / Mobile Device]
        PublicUI[Public Job Explorer & Application Form]
        AdminUI[Admin Dashboard & Recruiter Console]
    end

    subgraph API & Application Layer (Node / Express / Vercel Serverless)
        Router[Express REST API Router]
        RateLimiter[Rate Limiter Middleware]
        AuthMW[JWT Auth Middleware]
        Validator[Express-Validator Middleware]
        Controllers[Modular Controllers]
    end

    subgraph Data & Storage Layer
        DBPool[Mongoose Cached Connection Pool]
        Mongo[(MongoDB / Atlas / In-Memory DB)]
    end

    Browser --> PublicUI
    Browser --> AdminUI
    PublicUI -->|Public Requests: GET /jobs, POST /applications| Router
    AdminUI -->|Protected Requests: Bearer Token / Cookie| Router

    Router --> RateLimiter
    RateLimiter --> AuthMW
    AuthMW --> Validator
    Validator --> Controllers
    Controllers --> DBPool
    DBPool --> Mongo
```

---

## 8. Database Schema & Data Models

### Entity Relationships

```mermaid
erDiagram
    ADMIN ||--o{ RECRUITMENT_NOTE : authors
    JOB ||--o{ APPLICATION : associates
    APPLICATION ||--o{ RECRUITMENT_NOTE : contains
```

### Core Collections
1. **`admins`**: Manages administrative identities, bcrypt-hashed credentials, and access roles (`admin`, `superadmin`).
2. **`jobs`**: Encapsulates job opening metadata, compensation ranges, qualification criteria, deadline dates, and publication status (`draft`, `published`, `closed`, `archived`).
3. **`applications`**: Persists candidate submissions, contact details, educational background, work experience, technical skills, cover letters, and recruitment stages (`Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
4. **`recruitmentnotes`**: Stores timestamped, recruiter-attributed internal notes regarding applicant evaluations.

### Unique Compound Index for Duplicate Prevention
```javascript
applicationSchema.index({ jobId: 1, candidateEmail: 1 }, { unique: true });
```
This constraint ensures database-level atomicity: no two applications can share the same candidate email for the same job posting, even if submitted concurrently.

---

## 9. Security Engineering & Data Protection

### Implemented Measures
1. **Cryptographic Password Storage:** Passwords hashed using `bcrypt` with 10 salt rounds. Plaintext passwords are never logged or stored.
2. **Authentication Token Lifecycle:** JWTs signed with a high-entropy secret (`HS256`) and delivered via both Authorization headers and secure HttpOnly cookies.
3. **Brute-Force Rate Limiting:**
   - Administrator login endpoints limited to 10 requests per 15 minutes.
   - Public application submissions limited to 30 requests per 15 minutes.
4. **NoSQL Injection Mitigation:** Input queries are strictly validated and sanitized with escaped regular expressions, preventing query operator injections.
5. **Cross-Origin Resource Sharing (CORS):** Strict origin whitelisting supporting local development ports and production Vercel domains with credentialed exchanges.
6. **HTTP Security Headers:** Integrated `helmet` middleware configuring `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and strict referrer policies.
7. **Confidentiality Safeguards:** Candidate contact information and internal recruitment notes are completely inaccessible via public endpoints.

---

## 10. CSV Export & Spreadsheet Formula Injection Protection

Spreadsheet injection (CSV Injection) occurs when untrusted user input contains formula trigger characters (`=`, `+`, `-`, `@`, `\t`, `\r`, `%`). When opened in software like Microsoft Excel or LibreOffice Calc, the spreadsheet software may execute these cells as arbitrary formulas or shell commands.

### Engineering Solution:
CareerTrack implements an RFC 4180 generator that inspects all cell values before serialization. If a string begins with any trigger character, it is safely prefixed with a single quotation mark (`'`), forcing the spreadsheet software to treat the value strictly as literal text:
```javascript
const FORMULA_INJECTION_CHARS = ['=', '+', '-', '@', '\t', '\r', '%'];

export const sanitizeCsvField = (value) => {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  if (str.length > 0 && FORMULA_INJECTION_CHARS.includes(str.charAt(0))) {
    str = `'${str}`; // Neutralizes formula execution
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
};
```
Furthermore, internal evaluation notes are omitted from candidate exports by default to protect proprietary recruiter commentary.

---

## 11. Testing Methodology & Verification Results

Testing was conducted using **Vitest** and **Supertest** backed by **MongoMemoryServer 6.0.14** to validate API contracts against an isolated, in-memory MongoDB replica.

### Test Results Breakdown

| Test Suite | File | Test Cases | Result |
|---|---|---|---|
| **Administrator Authentication** | `backend/tests/auth.test.js` | 7 | **7 / 7 Passed** |
| **Job Management & Public Search** | `backend/tests/jobs.test.js` | 10 | **10 / 10 Passed** |
| **Candidate Applications & Workflow** | `backend/tests/applications.test.js` | 9 | **9 / 9 Passed** |
| **Recruitment Notes & CSV Export** | `backend/tests/notesAndCsv.test.js` | 5 | **5 / 5 Passed** |
| **Dashboard Analytics** | `backend/tests/stats.test.js` | 2 | **2 / 2 Passed** |
| **Total Automated Tests** | — | **33** | **33 / 33 Passed (100%)** |

### Frontend Build Verification
The React Vite frontend was built using `npm run build`:
- `dist/index.html`: 1.36 kB
- `dist/assets/*.css`: 42.01 kB
- `dist/assets/*.js`: 291.37 kB (gzipped: 79.69 kB)
- Result: **0 compilation errors, 0 warnings**.

---

## 12. Challenges Encountered & Engineering Solutions

1. **Concurrent Duplicate Submissions:**
   - *Challenge:* Relying solely on a `findOne()` query before inserting an application creates a race condition during concurrent requests.
   - *Solution:* Implemented a compound unique index `{ jobId: 1, candidateEmail: 1 }` in MongoDB. Handled error code `11000` in centralized error middleware to cleanly return an HTTP `409 Conflict`.
2. **Serverless Database Connection Churn:**
   - *Challenge:* In Vercel serverless environments, opening a new database connection per function invocation quickly exhausts connection limits.
   - *Solution:* Implemented a global cached connection singleton (`global.mongooseConnection`) in `backend/src/config/db.js` that reuses active database sockets across invocations.
3. **Application Availability & Expired Deadlines:**
   - *Challenge:* Jobs can expire over time without an administrator manually marking them closed.
   - *Solution:* Introduced dynamic availability checks that evaluate both status and deadline timestamps at both query and submission layers.
4. **Formula Injection in Exports:**
   - *Challenge:* Malicious candidates could enter payload strings (e.g. `=cmd|'/C calc'!A0`) in their name or cover letter.
   - *Solution:* Created a dedicated sanitization parser that quotes and escapes fields according to RFC 4180 and prepends single quotes to formula triggers.

---

## 13. Limitations & Future Enhancements

### Known Limitations
- Candidate applicants cannot log in to view their status dynamically; they rely on email communication from the talent team.
- Real-time websocket notifications are not included; dashboard data updates on page load or action triggers.

### Future Roadmap
- Webhook notifications and automated email dispatch via SendGrid or AWS SES upon status updates.
- Candidate self-service tracking portal using secure reference codes.
- Multi-tenant employer accounts with granular role-based permissions (Hiring Manager, Recruiter, Interviewer).

---

## 14. Conclusion

**CareerTrack** demonstrates a complete, production-grade MERN stack recruitment solution that adheres to all architectural, functional, security, and scope guidelines. By combining a public candidate application workflow, database-level concurrency protection, strict administrator authentication, real-time analytics, confidential recruitment notes, and formula-injection-safe CSV exports, the platform provides a robust foundation suitable for academic demonstration, technical viva evaluation, and real-world deployment.
