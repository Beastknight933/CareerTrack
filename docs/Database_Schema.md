# CareerTrack Database Schema Documentation

**Database Name:** `careertrack`  
**Database Engine:** MongoDB (Compatible with MongoDB Atlas & Local Community Server 6.0+)  
**Object Data Modeling (ODM):** Mongoose 8.x  

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    ADMIN ||--o{ RECRUITMENT_NOTE : writes
    JOB ||--o{ APPLICATION : receives
    APPLICATION ||--o{ RECRUITMENT_NOTE : contains

    ADMIN {
        ObjectId _id PK
        string name
        string email UK
        string password
        string role
        boolean isActive
        date lastLogin
        date createdAt
        date updatedAt
    }

    JOB {
        ObjectId _id PK
        string title
        string company
        string location
        string employmentType
        string experienceLevel
        object salaryRange
        array responsibilities
        array qualifications
        array requiredSkills
        array benefits
        string applicationInstructions
        string status
        date deadline
        boolean isArchived
        date postedAt
        date createdAt
        date updatedAt
    }

    APPLICATION {
        ObjectId _id PK
        ObjectId jobId FK
        string candidateName
        string candidateEmail
        string candidatePhone
        string educationalQualifications
        string experience
        array technicalSkills
        string coverLetter
        string status
        date appliedAt
        date createdAt
        date updatedAt
    }

    RECRUITMENT_NOTE {
        ObjectId _id PK
        ObjectId applicationId FK
        ObjectId adminId FK
        string adminName
        string content
        date createdAt
        date updatedAt
    }
```

---

## 2. Collections Specification

### A. Collection: `admins`

Stores authorized recruitment administrators and talent team members.

| Field | Type | Required | Constraints / Validation | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Auto-generated PK | Unique identifier |
| `name` | `String` | Yes | Trimmed, Max 100 chars | Administrator full display name |
| `email` | `String` | Yes | Unique, Lowercase, Trimmed, RFC 5322 regex | Recruiter login email |
| `password` | `String` | Yes | Min 8 chars, hashed with bcrypt (Cost: 10). Excluded by default (`select: false`) | Salted password hash |
| `role` | `String` | Yes | Enum: `['admin', 'superadmin']`, Default: `'admin'` | Access control role |
| `isActive` | `Boolean` | Yes | Default: `true` | Account active status flag |
| `lastLogin` | `Date` | No | Nullable | Timestamp of most recent authentication |
| `createdAt` | `Date` | Yes | Auto-populated by Mongoose | Record creation timestamp |
| `updatedAt` | `Date` | Yes | Auto-populated by Mongoose | Record last updated timestamp |

#### Indexes for `admins`
- `{ email: 1 }` (Unique): Ensures no duplicate accounts can exist and provides $O(1)$ lookups during login.

---

### B. Collection: `jobs`

Stores recruitment job postings, requirements, and lifecycle availability.

| Field | Type | Required | Constraints / Validation | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Auto-generated PK | Unique job identifier |
| `title` | `String` | Yes | Trimmed, Max 150 chars, Indexed | Job role title (e.g. Senior Full Stack Engineer) |
| `company` | `String` | Yes | Trimmed, Max 100 chars, Indexed | Hiring organization / department |
| `location` | `String` | Yes | Trimmed, Max 100 chars, Indexed | Work location or "Remote" |
| `employmentType` | `String` | Yes | Enum: `['Full-time', 'Part-time', 'Contract', 'Internship', 'Remote']` | Employment contract classification |
| `experienceLevel` | `String` | Yes | Enum: `['Entry Level', 'Mid Level', 'Senior Level', 'Lead / Executive']` | Seniority requirements |
| `salaryRange.min` | `Number` | No | Min: 0, Default: 0 | Annual compensation floor |
| `salaryRange.max` | `Number` | No | Min: 0, Default: 0 | Annual compensation ceiling |
| `salaryRange.currency` | `String` | No | Default: `'USD'`, Uppercase | Currency code |
| `salaryRange.isDisclosed` | `Boolean` | Yes | Default: `true` | Visibility to public visitors |
| `responsibilities` | `[String]` | Yes | Array of non-empty strings, Min: 1 | Key job responsibilities |
| `qualifications` | `[String]` | Yes | Array of non-empty strings, Min: 1 | Educational and professional requirements |
| `requiredSkills` | `[String]` | Yes | Array of non-empty strings, Min: 1, Indexed | Technical skill tags |
| `benefits` | `[String]` | No | Default: `[]` | Perks, health, 401k, PTO details |
| `applicationInstructions` | `String` | No | Trimmed, Max 1000 chars | Custom instructions for candidates |
| `status` | `String` | Yes | Enum: `['draft', 'published', 'closed', 'archived']`, Default: `'draft'` | Publication lifecycle state |
| `deadline` | `Date` | No | Nullable | Application deadline timestamp |
| `isArchived` | `Boolean` | Yes | Default: `false`, Indexed | Soft-deletion flag |
| `postedAt` | `Date` | Yes | Default: `Date.now` | Publication date for public sorting |
| `createdAt` | `Date` | Yes | Auto-populated by Mongoose | Record creation timestamp |
| `updatedAt` | `Date` | Yes | Auto-populated by Mongoose | Record last updated timestamp |

#### Virtual Fields
- `isAcceptingApplications` (`Boolean`): Computed dynamically:
  $$\text{isAcceptingApplications} = (\text{status} = \text{'published'}) \land (\neg\text{isArchived}) \land (\text{deadline} = \text{null} \lor \text{deadline} \ge \text{now})$$

#### Indexes for `jobs`
- `{ status: 1, isArchived: 1, postedAt: -1 }`: Essential compound index for public job browsing and sorting. Eliminates in-memory sorting.
- `{ status: 1, employmentType: 1, experienceLevel: 1 }`: Optimizes faceted filtering in the public explorer.
- `{ company: 1, title: 1 }`: Accelerates administrative job searches.

---

### C. Collection: `applications`

Stores candidate applications submitted directly through the public portal without requiring user registration.

| Field | Type | Required | Constraints / Validation | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Auto-generated PK | Unique application reference |
| `jobId` | `ObjectId` | Yes | Ref: `'Job'`, Indexed | Reference to the associated Job document |
| `candidateName` | `String` | Yes | Trimmed, 2-100 chars | Candidate legal name |
| `candidateEmail` | `String` | Yes | Lowercase, Trimmed, Valid RFC 5322 email | Candidate contact email |
| `candidatePhone` | `String` | Yes | Trimmed, 7-25 chars, Valid phone regex | Candidate contact telephone |
| `educationalQualifications` | `String` | Yes | Trimmed, Max 500 chars | Highest degree, major, institution |
| `experience` | `String` | Yes | Trimmed, Max 1500 chars | Summary of work history and tenure |
| `technicalSkills` | `[String]` | Yes | Array of non-empty strings, Min: 1 | Declared technical competencies |
| `coverLetter` | `String` | Yes | Trimmed, 20-4000 chars | Candidate statement of interest and fit |
| `status` | `String` | Yes | Enum: 6 formal guideline statuses, Default: `'Submitted'` | Recruitment stage |
| `appliedAt` | `Date` | Yes | Default: `Date.now`, Indexed | Submission timestamp |
| `createdAt` | `Date` | Yes | Auto-populated by Mongoose | Record creation timestamp |
| `updatedAt` | `Date` | Yes | Auto-populated by Mongoose | Status update timestamp |

#### The 6 Formal Guideline Application Statuses
1. **`Submitted`** (Default initial status upon submission)
2. **`Under Review`** (Application screened by recruiter)
3. **`Shortlisted`** (Passed preliminary review)
4. **`Interview Scheduled`** (Technical or managerial panel set)
5. **`Selected`** (Offer extended and accepted)
6. **`Rejected`** (Candidate disqualified or position filled)

#### Compound Unique Index for Duplicate Prevention
```javascript
applicationSchema.index({ jobId: 1, candidateEmail: 1 }, { unique: true });
```
- **Technical Justification:** Guarantees atomicity and duplicate prevention at the storage engine level. Even under high-concurrency race conditions, MongoDB will reject a duplicate insert with error code `11000`, which our backend catches and translates into an HTTP `409 Conflict`.
- **Compound Index for Admin Filtering:** `{ jobId: 1, status: 1, appliedAt: -1 }` optimizes candidate pipeline filtering.

---

### D. Collection: `recruitmentnotes`

Stores confidential administrative commentary and interview assessments. Kept strictly private from public access.

| Field | Type | Required | Constraints / Validation | Description |
|---|---|---|---|---|
| `_id` | `ObjectId` | Yes | Auto-generated PK | Unique note identifier |
| `applicationId` | `ObjectId` | Yes | Ref: `'Application'`, Indexed | Associated application reference |
| `adminId` | `ObjectId` | Yes | Ref: `'Admin'` | Administrator who authored the note |
| `adminName` | `String` | Yes | Trimmed | Display name of the administrator |
| `content` | `String` | Yes | Trimmed, 1-2000 chars | Confidential evaluation note text |
| `createdAt` | `Date` | Yes | Auto-populated by Mongoose | Note creation timestamp |
| `updatedAt` | `Date` | Yes | Auto-populated by Mongoose | Note last modified timestamp |

#### Indexes for `recruitmentnotes`
- `{ applicationId: 1, createdAt: -1 }`: Optimizes chronological timeline retrieval for candidate drawers.

---

## 3. Data Integrity & Archival Rules

### Referential Integrity on Job Deletion
To prevent orphaned candidate applications:
1. When an administrator requests deletion of a job:
   - The backend checks `Application.countDocuments({ jobId })`.
   - If applications exist ($\text{count} > 0$), the job is **soft-archived** (`isArchived: true`, `status: 'archived'`). It is immediately removed from public listings, but all candidate application records and historical recruitment notes remain fully intact.
   - If zero applications exist ($\text{count} = 0$), permanent deletion (`findByIdAndDelete`) is executed safely.

### Application Availability Enforcement
The backend enforces availability at the database query level:
- Visitors cannot query draft, closed, or expired jobs.
- Direct API submissions to unavailable jobs are validated against current job status and deadline before persistence.

---

## 4. Fictional Sample Database Documents

### Administrator Document
```json
{
  "_id": { "$oid": "6714a90f12c34a0012345678" },
  "name": "Eleanor Vance (Head of Talent)",
  "email": "admin@careertrack.local",
  "password": "$2a$10$e7K9h9h3Hq8W2hD.GZ... (bcrypt hash)",
  "role": "superadmin",
  "isActive": true,
  "lastLogin": { "$date": "2026-10-20T11:24:00.000Z" },
  "createdAt": { "$date": "2026-10-15T09:00:00.000Z" }
}
```

### Job Document
```json
{
  "_id": { "$oid": "6714b1a234f9a10023456789" },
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
  "responsibilities": [
    "Design and architect performant REST APIs using Node.js and Express.",
    "Build responsive, accessible user interfaces using modern React and Vite."
  ],
  "qualifications": [
    "5+ years of full-stack web application development experience.",
    "Demonstrated expertise in JavaScript/TypeScript, React, Node.js, and MongoDB."
  ],
  "requiredSkills": ["React", "Node.js", "Express", "MongoDB", "Tailwind CSS"],
  "benefits": ["Comprehensive Health, Dental & Vision", "401(k) matching up to 5%"],
  "applicationInstructions": "Submit your application through the portal.",
  "status": "published",
  "deadline": { "$date": "2026-11-20T00:00:00.000Z" },
  "isArchived": false,
  "postedAt": { "$date": "2026-10-18T10:00:00.000Z" }
}
```

### Candidate Application Document
```json
{
  "_id": { "$oid": "6714c3d456a78b0034567890" },
  "jobId": { "$oid": "6714b1a234f9a10023456789" },
  "candidateName": "Sophia Lin",
  "candidateEmail": "sophia.lin@example.org",
  "candidatePhone": "+1 (415) 555-0192",
  "educationalQualifications": "B.S. in Computer Science, UC Berkeley (2020)",
  "experience": "4 years of full-stack engineering at Fintech startup.",
  "technicalSkills": ["React", "Node.js", "Express", "MongoDB", "TypeScript"],
  "coverLetter": "I have been following Veloce Labs for over two years...",
  "status": "Shortlisted",
  "appliedAt": { "$date": "2026-10-19T14:30:00.000Z" }
}
```

### Confidential Recruitment Note Document
```json
{
  "_id": { "$oid": "6714d8e901f23c0045678901" },
  "applicationId": { "$oid": "6714c3d456a78b0034567890" },
  "adminId": { "$oid": "6714a90f12c34a0012345678" },
  "adminName": "Eleanor Vance (Head of Talent)",
  "content": "Impressive portfolio project demonstrating custom Mongoose aggregation and token security. Scheduled for technical panel round.",
  "createdAt": { "$date": "2026-10-19T16:00:00.000Z" }
}
```
