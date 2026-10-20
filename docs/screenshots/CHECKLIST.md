# CareerTrack UI & Demonstration Checklist

This document provides a structured verification checklist and demonstration guide for technical viva presentations and quality audits.

---

## 1. Visual Verification Checklist

| # | Screen / State | Description | Verification URL / Trigger |
|---|---|---|---|
| 1 | **Public Job Explorer (Homepage)** | Clean hero section, search bar, active opening cards with badges, metadata, salary indicators, and pagination. | `GET /` |
| 2 | **Search & Faceted Filtering** | Dynamic keyword search, employment type dropdown, experience level, and location filtering. | `GET /?search=Engineer&employmentType=Full-time` |
| 3 | **Individual Job Detail Page** | Full role specifications, responsibilities bullet list, qualifications, technical skill chips, benefits, and deadline banner. | `GET /jobs/:id` |
| 4 | **Candidate Application Modal** | Clean input form for full name, email, phone, qualifications, experience, skills, and cover letter. | Click "Apply for this Role" on any eligible job. |
| 5 | **Application Submission Confirmation** | Post-submission confirmation display showing unique Application Reference ID, candidate email, and next steps. | Submit valid candidate application. |
| 6 | **Form Validation Feedback** | Real-time field validation highlighting missing fields, malformed emails, or invalid phone numbers. | Attempt submitting empty form. |
| 7 | **Duplicate Application Warning** | Clear HTTP 409 Conflict message explaining candidate has already applied for this opening. | Attempt submitting application with same email twice. |
| 8 | **Closed / Expired Job State** | Clear "Applications Closed" badge on jobs past their deadline or marked closed. | View closed or expired job. |
| 9 | **Administrator Login Portal** | Recruiter login card with email and password inputs, error alerts, and "Fill Demo Credentials" button. | `GET /admin/login` |
| 10 | **Recruitment Analytics Dashboard** | Top KPI cards (Total Applications, Active Jobs, Total Jobs, Expired), 6-stage candidate pipeline distribution, and recent applications table. | `GET /admin/dashboard` |
| 11 | **Job Management Datatable** | Table of all job postings (draft, published, closed, archived) with application count badges and quick actions. | `GET /admin/jobs` |
| 12 | **Job Creation & Edit Modal** | Multi-section modal with dynamic responsibility rows, qualification rows, skill tags, compensation, and status options. | Click "Create New Job" on `/admin/jobs`. |
| 13 | **Publication & Closure Toggles** | Quick one-click action icons to toggle job status between Published and Closed. | Status action buttons on `/admin/jobs`. |
| 14 | **Candidate Applications Datatable** | Comprehensive applicant list with job filter, pipeline status filter, date range picker, and candidate search. | `GET /admin/applications` |
| 15 | **Candidate Review Drawer** | Modal displaying complete candidate background, experience, skills, and submitted cover letter. | Click "Review" on any candidate row. |
| 16 | **Recruitment Stage Controller** | Dropdown inside candidate review drawer allowing immediate transition across the 6 formal guideline statuses. | Status dropdown inside candidate drawer. |
| 17 | **Private Recruitment Notes Timeline** | Confidential evaluation note thread showing recruiter author, timestamp, add note form, edit, and delete actions. | Notes section inside candidate review drawer. |
| 18 | **RFC 4180 CSV Export Action** | One-click export downloading sanitized candidate records matching active filters. | Click "Export Filtered CSV" on `/admin/applications`. |
| 19 | **Responsive Mobile Layout** | Mobile navigation drawer, responsive tables, and touch-friendly controls. | Viewport width < 768px. |

---

## 2. Technical Viva Demonstration Script

Follow this step-by-step walkthrough during viva or project evaluation:

1. **Public Job Browsing:**
   - Open `http://localhost:5173/` in a clean incognito window.
   - Show that jobs load from the MongoDB backend without requiring any account signup.
   - Filter by "Full-time" or type a keyword in the search bar.
2. **Reviewing Job Details:**
   - Click on "Senior Full Stack Engineer (MERN)".
   - Review the requirements, salary disclosure, and application deadline.
3. **Submitting a Candidate Application:**
   - Click "Apply for this Role".
   - Fill in candidate credentials (e.g. John Doe, `john.doe@example.com`, qualifications, and cover letter).
   - Submit the form and verify the unique **Application Reference ID** returned.
4. **Duplicate Prevention Verification:**
   - Reopen the application modal for the same job and re-enter `john.doe@example.com`.
   - Submit and demonstrate that the system rejects the duplicate with an immediate conflict warning.
5. **Recruiter Authentication:**
   - Navigate to `/admin/login`.
   - Click "Fill Demo Credentials" to populate `admin@careertrack.local` and `AdminSecurePassword123!`.
   - Sign in and arrive at the protected **Recruitment Dashboard**.
6. **Pipeline Analytics Inspection:**
   - Inspect the real MongoDB statistics: Total Applications, Active Openings, and the 6-stage pipeline breakdown (`Submitted`, `Under Review`, `Shortlisted`, `Interview Scheduled`, `Selected`, `Rejected`).
7. **Reviewing Applications:**
   - Click "Candidate Applications" or review from recent activity.
   - Locate the newly submitted application from John Doe.
   - Open the "Review" drawer to inspect qualifications and cover letter.
8. **Updating Candidate Status:**
   - Change the candidate's stage from `Submitted` to `Shortlisted`.
   - Notice that the badge updates immediately and reflects across the pipeline.
9. **Confidential Recruitment Notes:**
   - In the candidate drawer, type an evaluation note: "Candidate passed technical screening with distinction."
   - Click "Add Internal Note" and demonstrate the recruiter attribution and timestamp.
10. **CSV Export & Formula Protection:**
    - Click "Export Filtered CSV".
    - Open the downloaded CSV in Excel or a text editor to show formatted candidate data and verify that fields starting with formula characters are sanitized.
11. **Job Lifecycle Management:**
    - Navigate to "Job Postings" on the admin console.
    - Create a new job in "draft" status and verify it does NOT appear on the public portal.
    - Publish the job and verify it appears immediately for public visitors.
