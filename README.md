# CareerTrack — Full-Stack Job Portal & Recruitment System

[![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue.svg)](https://reactjs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/Vite%20Build-Passing-emerald.svg)](https://vitejs.dev/)
[![Automated Tests](https://img.shields.io/badge/Vitest-33%2F33%20Passed-brightgreen.svg)](docs/Test_Cases.md)
[![Deployment](https://img.shields.io/badge/Deployment-Vercel%20Ready-black.svg)](https://vercel.com/)

**CareerTrack** is an enterprise-grade full-stack recruitment management platform built with the MERN stack (MongoDB, Express.js, React.js, Node.js) with Vite, Tailwind CSS, and REST API architecture. It satisfies all formal requirements of the Full Stack Web Development / MERN Stack Major Engineering Program.

---

## Table of Contents
- [1. Project Overview & Architecture](#1-project-overview--architecture)
- [2. Key Features & User Roles](#2-key-features--user-roles)
- [3. Scope Boundaries](#3-scope-boundaries)
- [4. Technology Stack](#4-technology-stack)
- [5. Project Directory Structure](#5-project-directory-structure)
- [6. Prerequisites & Local Setup](#6-prerequisites--local-setup)
- [7. Environment Variables](#7-environment-variables)
- [8. Administrator Provisioning & Seeder](#8-administrator-provisioning--seeder)
- [9. Running the Application](#9-running-the-application)
- [10. Automated Testing & Quality Assurance](#10-automated-testing--quality-assurance)
- [11. MongoDB Atlas Configuration Guide](#11-mongodb-atlas-configuration-guide)
- [12. Vercel Deployment Instructions](#12-vercel-deployment-instructions)
- [13. Comprehensive Project Documentation](#13-comprehensive-project-documentation)
- [14. Viva & Demonstration Guide](#14-viva--demonstration-guide)

---

## 1. Project Overview & Architecture

CareerTrack provides two unified user experiences:
1. **Public Job Seekers & Visitors:** A frictionless, modern job discovery portal where visitors can search, filter, and apply directly to published openings without registering an account.
2. **Authorized Recruiters & Talent Operations:** A protected, authenticated administration console featuring real-time recruitment pipeline metrics, job opening lifecycle management, candidate review, confidential internal evaluation notes, and formula-injection-safe CSV export.

### System Architecture Diagram

```
+-------------------------------------------------------------------------+
|                              CLIENT TIER                                |
|  React 18 + Vite SPA  *  Tailwind CSS Design System  *  Lucide Icons    |
|  Public Explorer & Job Details   |   Admin Console & Pipeline Dashboard  |
+-------------------------------------------------------------------------+
                                   |
                     RESTful HTTPS JSON Requests
                                   |
+-------------------------------------------------------------------------+
|                             API & SERVER                                |
|      Node.js + Express.js  (Standalone or Vercel Serverless Function)   |
|   - Rate Limiting (Login & Submissions)   - JWT Authentication & AuthZ  |
|   - Express-Validator Input Sanitization  - Centralized Error Handler   |
|   - RFC 4180 CSV Export Generator with Formula Injection Protection     |
+-------------------------------------------------------------------------+
                                   |
                        Mongoose ODM (Pooled)
                                   |
+-------------------------------------------------------------------------+
|                            DATABASE TIER                                |
|                   MongoDB Atlas / Local MongoDB                         |
|   - admins: bcrypt-salted credential store                              |
|   - jobs: indexed publication & deadline state machine                  |
|   - applications: unique compound index { jobId, candidateEmail }       |
|   - recruitmentnotes: confidential timestamped recruiter commentary     |
+-------------------------------------------------------------------------+
```

---

## 2. Key Features & User Roles

### Public Visitors & Candidates
- **No Registration Required:** Apply to published jobs directly without creating an account or logging in.
- **Search & Multi-Facet Filtering:** Search by job title, hiring company, location, or technical skill; filter by employment type and experience level; sort by date, salary, or title.
- **Job Details View:** Comprehensive job description, key responsibilities, educational qualifications, skill badges, benefits, and application deadline countdown.
- **Application Availability:** Automatically disables submissions for draft, closed, archived, or deadline-expired positions.
- **Instant Confirmation:** Generates a unique Application Reference ID upon successful submission.
- **Duplicate Prevention:** Disallows submitting duplicate applications to the same job with the same email.

### Authorized Administrators & Recruiters
- **Secure Authentication:** Salted bcrypt password hashing with JWT authorization, HttpOnly cookie support, and brute-force rate limiting.
- **Recruitment Dashboard:** Real-time analytics computed directly from MongoDB (Total Applications, Active Openings, Drafts, Closed, Expired, and 6-stage pipeline distributions).
- **Job Lifecycle Controls:** Create, edit, publish, unpublish, close, reopen, and archive job postings. Referential integrity ensures jobs with applications are archived rather than destructively deleted.
- **6-Stage Application Pipeline:** Transition candidates across exact formal guideline statuses:
  - `Submitted` (default initial state)
  - `Under Review`
  - `Shortlisted`
  - `Interview Scheduled`
  - `Selected`
  - `Rejected`
- **Private Recruitment Notes:** Add, edit, and delete confidential recruiter evaluation notes attributed with the author's name and timestamp. Notes are strictly shielded from public endpoints.
- **RFC 4180 CSV Export:** Export filtered candidate records with built-in **Spreadsheet Formula Injection Protection** (neutralizes potential `=cmd` or `@HYPERLINK` payloads).

---

## 3. Scope Boundaries

In accordance with official academic training guidelines:
- **NO Resume File Uploads:** Third-party storage integrations (AWS S3, Cloudinary, Multer disk storage) are excluded to ensure zero file-storage dependencies.
- **NO Paid SMS OTP Verification:** Paid SMS provider dependencies (Twilio, SNS) are excluded in favor of normalized email verification and recruiter authorization.

---

## 4. Technology Stack

- **Frontend:** React 18, Vite 5, React Router 6, Tailwind CSS 3, Lucide React
- **Backend:** Node.js, Express.js 4, Mongoose 8
- **Database:** MongoDB (Local or MongoDB Atlas)
- **Security:** bcryptjs, jsonwebtoken, helmet, express-rate-limit, cookie-parser
- **Testing:** Vitest 1.6, Supertest 7, MongoMemoryServer 6.0
- **Deployment:** Vercel (Frontend & Serverless Backend) + MongoDB Atlas

---

## 5. Project Directory Structure

```
CareerTrack/
├── api/
│   └── index.js                   # Vercel Serverless Function entry point
├── backend/
│   ├── src/
│   │   ├── config/                # Database pool & environment loader
│   │   ├── controllers/           # Auth, Job, Application, Note, Stats controllers
│   │   ├── middleware/            # JWT auth, Rate limiters, Error handler, Validators
│   │   ├── models/                # Admin, Job, Application, RecruitmentNote schemas
│   │   ├── routes/                # Modular REST API routes
│   │   ├── utils/                 # CSV generator, formatters, response helpers
│   │   ├── validators/            # Express-validator schemas
│   │   ├── app.js                 # Configured Express application instance
│   │   └── server.js              # Local HTTP development server
│   ├── tests/                     # 33 Vitest + Supertest integration tests
│   ├── vitest.config.js           # Test configuration with MongoMemoryServer
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI components (Navbar, Footer, Modals)
│   │   ├── context/               # AuthContext & ToastContext providers
│   │   ├── pages/                 # Public Explorer, Job Details, Admin pages
│   │   ├── services/              # Centralized API client & endpoint services
│   │   ├── utils/                 # Status badges, formatters, constants
│   │   ├── App.jsx                # React Router navigation tree
│   │   ├── main.jsx               # React DOM entry point
│   │   └── index.css              # Tailwind base & utilities
│   ├── index.html
│   ├── vite.config.js             # Vite development server & proxy configuration
│   ├── tailwind.config.js
│   └── package.json
├── docs/
│   ├── API_Documentation.md       # Complete REST API specification
│   ├── Database_Schema.md         # Data models, indexes, & ER diagram
│   ├── Test_Cases.md              # 33 automated test cases matrix & results
│   ├── Project_Report.md          # 22-section formal academic project report
│   └── screenshots/
│       └── CHECKLIST.md           # Visual verification & viva presentation guide
├── scripts/
│   ├── create-admin.js            # Secure interactive administrator provisioning tool
│   └── seed-demo-data.js          # Realistic demo dataset seeder
├── .env.example                   # Environment variable template
├── .gitignore
├── vercel.json                    # Vercel monorepo deployment configuration
└── README.md
```

---

## 6. Prerequisites & Local Setup

### Prerequisites
- **Node.js:** v18.0.0 or higher (v20+ recommended)
- **npm:** v9.0.0 or higher
- **MongoDB:** Local MongoDB daemon (optional, as automated tests use an isolated in-memory replica) or a free MongoDB Atlas connection string.

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/CareerTrack.git
cd CareerTrack
```

### 2. Install Dependencies
Install dependencies for both backend and frontend:
```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
cd ..
```

---

## 7. Environment Variables

Create `.env` inside `backend/` (or copy from `.env.example`):
```bash
cp .env.example backend/.env
```

### Environment Variable Reference

| Variable | Default Value | Description |
|---|---|---|
| `PORT` | `5000` | Port for the Express backend server |
| `NODE_ENV` | `development` | Runtime environment (`development`, `production`, `test`) |
| `MONGODB_URI` | `mongodb://localhost:27017/careertrack` | MongoDB connection URI (Local or Atlas) |
| `JWT_SECRET` | `careertrack_dev_jwt_secret...` | 32+ character signing key for JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | Token validity duration |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed CORS origin for local frontend |
| `ADMIN_NAME` | `System Administrator` | Default administrator display name |
| `ADMIN_EMAIL` | `admin@careertrack.local` | Default administrator login email |
| `ADMIN_PASSWORD` | `AdminSecurePassword123!` | Default administrator login password |

---

## 8. Administrator Provisioning & Seeder

### Option A: Seed Full Demo Dataset (Recommended for Viva Demo)
Seeds an administrator account, 7 job openings across all publication states, 7 candidate applications spanning all 6 pipeline stages, and confidential recruitment notes.

> **Note on Demo Data:** The sample dataset (including job postings, descriptions, qualifications, candidate profiles, and cover letters) was created with the help of AI for development, testing, and viva demonstration purposes. No real personal or corporate data is included.

```bash
cd backend
npm run seed
```
**Default Recruiter Credentials:**
- **Email:** `admin@careertrack.local`
- **Password:** `AdminSecurePassword123!`

### Option B: Interactive Administrator Creation Tool
Provision a custom administrator account interactively:
```bash
cd backend
npm run create-admin
```

---

## 9. Running the Application

### Start the Backend Server (Port 5000)
```bash
cd backend
npm run dev
```
Backend will be available at: `http://localhost:5000`  
Health check endpoint: `http://localhost:5000/api/health`

### Start the Frontend Application (Port 5173)
In a separate terminal:
```bash
cd frontend
npm run dev
```
Frontend will be available at: `http://localhost:5173`

The Vite development server automatically proxies `/api` calls to `http://localhost:5000`, eliminating local CORS configuration issues.

---

## 10. Automated Testing & Quality Assurance

CareerTrack includes a comprehensive automated test suite testing the REST APIs against an isolated, zero-config in-memory MongoDB replica (`mongodb-memory-server`).

### Run Test Suite
```bash
cd backend
npm test
```

### Test Suite Coverage (33 Passing Tests)
- **`tests/auth.test.js` (7 tests):** Admin login, invalid passwords, non-existent accounts, protected route token verification, session logout.
- **`tests/jobs.test.js` (10 tests):** Published vs draft job filtering, search by title/company/location, faceted filters, pagination, public detail views, admin job CRUD, status updates, soft-archival.
- **`tests/applications.test.js` (9 tests):** Direct candidate application submission without login, validation checks, duplicate application prevention via compound unique index, closed job rejection, expired deadline rejection, 6-stage status transitions.
- **`tests/notesAndCsv.test.js` (5 tests):** Confidential recruitment notes CRUD, public access shielding, authenticated CSV export, spreadsheet formula injection sanitization.
- **`tests/stats.test.js` (2 tests):** Real MongoDB aggregation analytics, active opening counts, and 6-stage application distribution breakdown.

---

## 11. MongoDB Atlas Configuration Guide

To deploy CareerTrack to production with persistent cloud database storage:

1. **Create Free MongoDB Atlas Cluster:**
   - Sign up at [mongodb.com/atlas](https://www.mongodb.com/atlas).
   - Create a free shared `M0` cluster.
2. **Create Database User:**
   - Under **Database Access**, create a user with `Read and write to any database` privileges.
   - Use a strong generated password.
3. **Configure Network Access:**
   - Under **Network Access**, add an IP Access List entry.
   - For Vercel serverless deployment, add `0.0.0.0/0` (Allow access from anywhere).
4. **Obtain Connection String:**
   - Click **Connect** -> **Drivers** -> Select **Node.js**.
   - Copy the SRV URI:
     `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/careertrack?retryWrites=true&w=majority`
5. **Populate Remote Database:**
   - Set `MONGODB_URI` in `backend/.env` to the Atlas URI and run:
     ```bash
     cd backend && npm run seed
     ```

---

## 12. Vercel Deployment Instructions

CareerTrack is configured for deployment on Vercel as a unified project via `vercel.json` and the `api/index.js` serverless function.

### Option 1: Vercel CLI (Recommended)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from project root
vercel
```

### Option 2: GitHub Integration via Vercel Dashboard
1. Push the repository to GitHub.
2. Import the repository in [Vercel Dashboard](https://vercel.com/new).
3. In **Project Settings**:
   - **Framework Preset:** Vite
   - **Root Directory:** `./`
   - **Build Command:** `cd frontend && npm install && npm run build`
   - **Output Directory:** `frontend/dist`
4. In **Environment Variables**, add:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: High-entropy 32+ character signing key.
   - `NODE_ENV`: `production`
5. Click **Deploy**. Vercel will bundle the Vite frontend and expose `/api` through the serverless function handler in `api/index.js`.

---

## 13. Comprehensive Project Documentation

Detailed technical documentation is maintained in the `docs/` directory:
- 📖 [REST API Documentation](docs/API_Documentation.md): Complete specifications for all 22 endpoints with request/response schemas.
- 🗄️ [Database Schema & ER Diagram](docs/Database_Schema.md): Schema attributes, indexing justifications, and Mermaid diagrams.
- 🧪 [Test Cases Matrix & Results](docs/Test_Cases.md): Documented results for all 33 automated test cases.
- 📋 [Comprehensive Academic Project Report](docs/Project_Report.md): 22-section major project report for academic viva and university evaluation.
- 🔍 [Visual Checklist & Walkthrough](docs/screenshots/CHECKLIST.md): Demonstration script and screenshot checklist.

---

## 14. Viva & Demonstration Guide

During your technical demonstration or viva presentation:
1. **Explore Jobs:** Open the public homepage. Search for keywords and demonstrate that active openings update dynamically.
2. **Submit Application:** Choose a job, open the application form, and submit without logging in. Point out the returned **Application Reference ID**.
3. **Show Duplicate Prevention:** Try submitting the same email again for the same job. Demonstrate the immediate `409 Conflict` prevention enforced by MongoDB's unique compound index.
4. **Log In as Recruiter:** Navigate to `/admin/login`, click "Fill Demo Credentials", and sign in.
5. **Inspect Pipeline Dashboard:** Highlight the real-time calculated metrics across the 6 formal guideline statuses (`Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
6. **Add Internal Notes:** Open the candidate's review drawer and record an evaluation note. Emphasize that notes are confidential and never exposed via public endpoints.
7. **Export CSV:** Click "Export Filtered CSV" and explain how dangerous formula triggers (`=`, `@`, `+`, `-`) are neutralized to protect against spreadsheet injection.
8. **Show Test Suite:** Run `npm test` in `backend/` to prove all 33 automated integration tests pass against an in-memory MongoDB database.
