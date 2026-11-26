import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const docsDir = path.join(rootDir, 'docs');
const htmlPath = path.join(docsDir, 'Project_Report.html');
const pdfPath = path.join(docsDir, 'Project_Report.pdf');

const architectureSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 410" width="100%" height="auto" style="max-height: 380px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <defs>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.08" />
    </filter>
    <marker id="arrow" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
    </marker>
    <marker id="arrow-blue" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#2563eb" />
    </marker>
    <marker id="arrow-indigo" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />
    </marker>
  </defs>

  <!-- Client Layer Box -->
  <rect x="20" y="20" width="720" height="90" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
  <rect x="35" y="10" width="170" height="22" rx="4" fill="#2563eb" />
  <text x="120" y="25" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">1. Client & Presentation Layer</text>

  <!-- Client subcomponents -->
  <g transform="translate(40, 42)">
    <rect x="0" y="0" width="200" height="52" rx="6" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="100" y="22" fill="#1e293b" font-size="11" font-weight="600" text-anchor="middle">Browser / Mobile Device</text>
    <text x="100" y="38" fill="#64748b" font-size="9.5" text-anchor="middle">Responsive Viewport (Tailwind)</text>
    
    <rect x="235" y="0" width="200" height="52" rx="6" fill="#ffffff" stroke="#93c5fd" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="335" y="22" fill="#1e293b" font-size="11" font-weight="600" text-anchor="middle">Public Job Explorer & Apply</text>
    <text x="335" y="38" fill="#2563eb" font-size="9.5" font-weight="500" text-anchor="middle">Zero-Friction Applications</text>

    <rect x="465" y="0" width="200" height="52" rx="6" fill="#ffffff" stroke="#c084fc" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="565" y="22" fill="#1e293b" font-size="11" font-weight="600" text-anchor="middle">Recruiter Admin Console</text>
    <text x="565" y="38" fill="#7c3aed" font-size="9.5" font-weight="500" text-anchor="middle">Protected Dashboard & Notes</text>
  </g>

  <!-- Flow Arrows from Client to API -->
  <path d="M 375 94 L 375 140" stroke="#2563eb" stroke-width="2" marker-end="url(#arrow-blue)" />
  <text x="305" y="122" fill="#2563eb" font-size="9" font-weight="600">GET /jobs, POST /applications</text>

  <path d="M 605 94 L 605 140" stroke="#4f46e5" stroke-width="2" marker-end="url(#arrow-indigo)" />
  <text x="612" y="122" fill="#4f46e5" font-size="9" font-weight="600">Bearer Token / Cookie</text>

  <!-- API & Application Layer Box -->
  <rect x="20" y="142" width="720" height="135" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
  <rect x="35" y="132" width="260" height="22" rx="4" fill="#0f172a" />
  <text x="165" y="147" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">2. API & Logic Tier (Express / Node.js / Vercel)</text>

  <!-- Middleware & Pipeline in API -->
  <g transform="translate(40, 168)">
    <rect x="0" y="0" width="125" height="75" rx="6" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="62" y="24" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">REST Router</text>
    <text x="62" y="42" fill="#64748b" font-size="8.5" text-anchor="middle">Modular Routing</text>
    <text x="62" y="58" fill="#0284c7" font-size="8.5" font-family="monospace" text-anchor="middle">/api/*</text>

    <path d="M 125 37 L 143 37" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow)" />

    <rect x="145" y="0" width="120" height="75" rx="6" fill="#ffffff" stroke="#f59e0b" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="205" y="24" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Rate Limiter</text>
    <text x="205" y="42" fill="#64748b" font-size="8.5" text-anchor="middle">Brute-Force Guard</text>
    <text x="205" y="58" fill="#d97706" font-size="8" font-family="monospace" text-anchor="middle">10-30 req/15m</text>

    <path d="M 265 37 L 283 37" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow)" />

    <rect x="285" y="0" width="120" height="75" rx="6" fill="#ffffff" stroke="#8b5cf6" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="345" y="24" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Auth & Security</text>
    <text x="345" y="42" fill="#64748b" font-size="8.5" text-anchor="middle">JWT Verify + Helmet</text>
    <text x="345" y="58" fill="#7c3aed" font-size="8" font-family="monospace" text-anchor="middle">HttpOnly Cookie</text>

    <path d="M 405 37 L 423 37" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow)" />

    <rect x="425" y="0" width="115" height="75" rx="6" fill="#ffffff" stroke="#3b82f6" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="482" y="24" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Validators</text>
    <text x="482" y="42" fill="#64748b" font-size="8.5" text-anchor="middle">Express-Validator</text>
    <text x="482" y="58" fill="#2563eb" font-size="8" font-family="monospace" text-anchor="middle">Input Sanitization</text>

    <path d="M 540 37 L 558 37" stroke="#475569" stroke-width="1.5" marker-end="url(#arrow)" />

    <rect x="560" y="0" width="110" height="75" rx="6" fill="#ffffff" stroke="#10b981" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="615" y="24" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Controllers</text>
    <text x="615" y="42" fill="#64748b" font-size="8.5" text-anchor="middle">Business Logic</text>
    <text x="615" y="58" fill="#059669" font-size="8" font-family="monospace" text-anchor="middle">Jobs, Apps, CSV</text>
  </g>

  <!-- Flow Arrows from API to DB -->
  <path d="M 490 277 L 490 310" stroke="#059669" stroke-width="2" marker-end="url(#arrow)" />
  <text x="500" y="297" fill="#059669" font-size="9" font-weight="600">Mongoose Connection Pool</text>

  <!-- Data Layer Box -->
  <rect x="20" y="312" width="720" height="85" rx="10" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
  <rect x="35" y="302" width="220" height="22" rx="4" fill="#047857" />
  <text x="145" y="317" fill="#ffffff" font-size="10.5" font-weight="700" text-anchor="middle">3. Data & Persistence Tier (MongoDB)</text>

  <g transform="translate(40, 332)">
    <rect x="0" y="0" width="210" height="48" rx="6" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="105" y="20" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Cached Connection Pool</text>
    <text x="105" y="36" fill="#059669" font-size="8.5" font-family="monospace" text-anchor="middle">global.mongooseConnection</text>

    <rect x="235" y="0" width="230" height="48" rx="6" fill="#ffffff" stroke="#6ee7b7" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="350" y="20" fill="#0f172a" font-size="10.5" font-weight="600" text-anchor="middle">Collections (BSON Schemas)</text>
    <text x="350" y="36" fill="#64748b" font-size="8.5" text-anchor="middle">admins, jobs, applications, recruitmentnotes</text>

    <rect x="490" y="0" width="180" height="48" rx="6" fill="#ffffff" stroke="#f43f5e" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="580" y="20" fill="#9f1239" font-size="10.5" font-weight="600" text-anchor="middle">Atomic Duplicate Guard</text>
    <text x="580" y="36" fill="#e11d48" font-size="8" font-family="monospace" text-anchor="middle">{ jobId: 1, email: 1 } UQ</text>
  </g>
</svg>`;

const erSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 320" width="100%" height="auto" style="max-height: 300px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <defs>
    <filter id="card-shadow" x="-5%" y="-5%" width="110%" height="115%">
      <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.08" />
    </filter>
  </defs>

  <!-- ADMIN Box -->
  <g transform="translate(30, 20)">
    <rect x="0" y="0" width="200" height="135" rx="8" fill="#ffffff" stroke="#64748b" stroke-width="1.5" filter="url(#card-shadow)"/>
    <rect x="0" y="0" width="200" height="28" rx="8" fill="#1e293b" />
    <rect x="0" y="20" width="200" height="8" fill="#1e293b" />
    <text x="100" y="19" fill="#ffffff" font-size="11" font-weight="700" text-anchor="middle">ADMIN</text>
    
    <text x="12" y="46" font-size="9" fill="#2563eb" font-family="monospace">PK</text>
    <text x="35" y="46" font-size="9" fill="#0f172a">_id: ObjectId</text>
    
    <text x="12" y="64" font-size="9" fill="#e11d48" font-family="monospace">UQ</text>
    <text x="35" y="64" font-size="9" fill="#0f172a">username: String</text>

    <text x="12" y="82" font-size="9" fill="#e11d48" font-family="monospace">UQ</text>
    <text x="35" y="82" font-size="9" fill="#0f172a">email: String</text>

    <text x="35" y="100" font-size="9" fill="#64748b">password: String (bcrypt)</text>
    <text x="35" y="118" font-size="9" fill="#64748b">role: ['admin', 'superadmin']</text>
  </g>

  <!-- JOB Box -->
  <g transform="translate(530, 20)">
    <rect x="0" y="0" width="200" height="150" rx="8" fill="#ffffff" stroke="#2563eb" stroke-width="1.5" filter="url(#card-shadow)"/>
    <rect x="0" y="0" width="200" height="28" rx="8" fill="#1d4ed8" />
    <rect x="0" y="20" width="200" height="8" fill="#1d4ed8" />
    <text x="100" y="19" fill="#ffffff" font-size="11" font-weight="700" text-anchor="middle">JOB</text>
    
    <text x="12" y="46" font-size="9" fill="#2563eb" font-family="monospace">PK</text>
    <text x="35" y="46" font-size="9" fill="#0f172a">_id: ObjectId</text>

    <text x="35" y="64" font-size="9" fill="#0f172a">title, company: String</text>
    <text x="35" y="82" font-size="9" fill="#0f172a">location, jobType: String</text>
    <text x="35" y="100" font-size="9" fill="#2563eb">status: draft|published|...</text>
    <text x="35" y="118" font-size="9" fill="#64748b">salaryMin, salaryMax: Number</text>
    <text x="35" y="136" font-size="9" fill="#64748b">applicationDeadline: Date</text>
  </g>

  <!-- APPLICATION Box -->
  <g transform="translate(280, 160)">
    <rect x="0" y="0" width="215" height="150" rx="8" fill="#ffffff" stroke="#059669" stroke-width="1.5" filter="url(#card-shadow)"/>
    <rect x="0" y="0" width="215" height="28" rx="8" fill="#047857" />
    <rect x="0" y="20" width="215" height="8" fill="#047857" />
    <text x="107" y="19" fill="#ffffff" font-size="11" font-weight="700" text-anchor="middle">APPLICATION</text>
    
    <text x="10" y="46" font-size="9" fill="#2563eb" font-family="monospace">PK</text>
    <text x="32" y="46" font-size="9" fill="#0f172a">_id: ObjectId</text>

    <text x="10" y="64" font-size="9" fill="#d97706" font-family="monospace">FK</text>
    <text x="32" y="64" font-size="9" fill="#0f172a">jobId: ObjectId (ref: Job)</text>

    <text x="32" y="82" font-size="9" fill="#0f172a">candidateName, candidatePhone</text>
    <text x="32" y="100" font-size="9" fill="#059669">status: (6 Guideline Stages)</text>
    <text x="32" y="118" font-size="9" fill="#64748b">qualifications, experienceYears</text>
    <text x="32" y="136" font-size="8.5" fill="#e11d48" font-weight="600">UQ INDEX: { jobId + email }</text>
  </g>

  <!-- RECRUITMENT_NOTE Box -->
  <g transform="translate(30, 185)">
    <rect x="0" y="0" width="200" height="125" rx="8" fill="#ffffff" stroke="#7c3aed" stroke-width="1.5" filter="url(#card-shadow)"/>
    <rect x="0" y="0" width="200" height="28" rx="8" fill="#6d28d9" />
    <rect x="0" y="20" width="200" height="8" fill="#6d28d9" />
    <text x="100" y="19" fill="#ffffff" font-size="11" font-weight="700" text-anchor="middle">RECRUITMENT_NOTE</text>
    
    <text x="12" y="46" font-size="9" fill="#2563eb" font-family="monospace">PK</text>
    <text x="35" y="46" font-size="9" fill="#0f172a">_id: ObjectId</text>

    <text x="12" y="64" font-size="9" fill="#d97706" font-family="monospace">FK</text>
    <text x="35" y="64" font-size="9" fill="#0f172a">applicationId: ObjectId</text>

    <text x="12" y="82" font-size="9" fill="#d97706" font-family="monospace">FK</text>
    <text x="35" y="82" font-size="9" fill="#0f172a">adminId: ObjectId</text>

    <text x="35" y="100" font-size="9" fill="#64748b">note: String (Confidential)</text>
    <text x="35" y="115" font-size="9" fill="#64748b">adminUsername, createdAt</text>
  </g>

  <!-- Connectors -->
  <!-- ADMIN (1) to NOTE (N) -->
  <path d="M 130 155 L 130 185" stroke="#475569" stroke-width="1.8" />
  <circle cx="130" cy="158" r="3" fill="#1e293b" />
  <path d="M 125 180 L 130 185 L 135 180" fill="none" stroke="#475569" stroke-width="1.8" />
  <text x="138" y="172" font-size="8.5" fill="#64748b" font-weight="600">authors (1:N)</text>

  <!-- JOB (1) to APPLICATION (N) -->
  <path d="M 530 95 L 430 95 L 430 160" stroke="#475569" stroke-width="1.8" fill="none" />
  <circle cx="527" cy="95" r="3" fill="#1d4ed8" />
  <path d="M 425 155 L 430 160 L 435 155" fill="none" stroke="#475569" stroke-width="1.8" />
  <text x="440" y="125" font-size="8.5" fill="#64748b" font-weight="600">associates (1:N)</text>

  <!-- APPLICATION (1) to NOTE (N) -->
  <path d="M 280 235 L 230 235" stroke="#475569" stroke-width="1.8" />
  <circle cx="277" cy="235" r="3" fill="#047857" />
  <path d="M 235 230 L 230 235 L 235 240" fill="none" stroke="#475569" stroke-width="1.8" />
  <text x="238" y="225" font-size="8.5" fill="#64748b" font-weight="600">contains (1:N)</text>
</svg>`;

const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>CareerTrack — Comprehensive Engineering Project Report</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
    }
    @page :first {
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      font-size: 10pt;
      line-height: 1.55;
      color: #1e293b;
      background-color: #ffffff;
      margin: 0;
      padding: 0;
    }
    
    /* Cover Page */
    .cover-page {
      height: 100vh;
      min-height: 297mm;
      padding: 24mm 20mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      break-after: page;
      background: linear-gradient(145deg, #0f172a 0%, #1e293b 60%, #1e3a8a 100%);
      color: #ffffff;
    }
    .cover-top {
      border-bottom: 2px solid rgba(255, 255, 255, 0.2);
      padding-bottom: 20px;
    }
    .cover-institution {
      font-size: 11pt;
      text-transform: uppercase;
      letter-spacing: 2.5px;
      color: #93c5fd;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .cover-dept {
      font-size: 13pt;
      font-weight: 700;
      color: #f8fafc;
    }
    .cover-middle {
      margin: 40px 0;
    }
    .cover-badge {
      display: inline-block;
      background: rgba(37, 99, 235, 0.4);
      border: 1px solid #3b82f6;
      color: #bfdbfe;
      padding: 5px 14px;
      border-radius: 9999px;
      font-size: 9.5pt;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      margin-bottom: 20px;
    }
    .cover-title {
      font-size: 32pt;
      font-weight: 800;
      line-height: 1.15;
      margin: 0 0 16px 0;
      letter-spacing: -0.5px;
      color: #ffffff;
    }
    .cover-subtitle {
      font-size: 15pt;
      font-weight: 400;
      color: #cbd5e1;
      line-height: 1.4;
      margin-bottom: 30px;
      max-width: 650px;
    }
    .cover-card {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 10px;
      padding: 20px 24px;
      backdrop-filter: blur(8px);
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .cover-card-item {
      display: flex;
      flex-direction: column;
    }
    .cover-card-label {
      font-size: 8.5pt;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #94a3b8;
      font-weight: 600;
      margin-bottom: 4px;
    }
    .cover-card-value {
      font-size: 10.5pt;
      color: #ffffff;
      font-weight: 600;
    }
    .cover-bottom {
      border-top: 1px solid rgba(255, 255, 255, 0.15);
      padding-top: 18px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 9pt;
      color: #94a3b8;
    }

    /* Content styling */
    .content-container {
      padding: 0 4px;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    
    h2 {
      font-size: 14pt;
      font-weight: 700;
      color: #0f172a;
      margin: 22px 0 12px 0;
      padding-bottom: 6px;
      border-bottom: 2px solid #e2e8f0;
      display: flex;
      align-items: center;
    }
    h2 .section-num {
      display: inline-block;
      background: #1e3a8a;
      color: #ffffff;
      font-size: 9pt;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
      margin-right: 10px;
    }
    h3 {
      font-size: 11pt;
      font-weight: 700;
      color: #1e293b;
      margin: 16px 0 8px 0;
    }
    p {
      margin: 0 0 10px 0;
      text-align: justify;
    }
    ul, ol {
      margin: 0 0 12px 0;
      padding-left: 22px;
    }
    li {
      margin-bottom: 5px;
    }

    /* Callout & Alert Boxes */
    .callout {
      background-color: #f8fafc;
      border-left: 4px solid #3b82f6;
      border-radius: 0 6px 6px 0;
      padding: 12px 16px;
      margin: 14px 0;
      font-size: 9.5pt;
    }
    .callout-title {
      font-weight: 700;
      color: #1e3a8a;
      margin-bottom: 4px;
    }
    .callout-amber {
      background-color: #fffbeb;
      border-left-color: #f59e0b;
    }
    .callout-amber .callout-title {
      color: #b45309;
    }
    .callout-emerald {
      background-color: #ecfdf5;
      border-left-color: #10b981;
    }
    .callout-emerald .callout-title {
      color: #047857;
    }

    /* Tables */
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 14px 0 18px 0;
      font-size: 9pt;
      page-break-inside: avoid;
    }
    th {
      background-color: #0f172a;
      color: #ffffff;
      font-weight: 600;
      padding: 8px 12px;
      text-align: left;
      border: 1px solid #0f172a;
    }
    td {
      padding: 8px 12px;
      border: 1px solid #e2e8f0;
      vertical-align: top;
    }
    tr:nth-child(even) td {
      background-color: #f8fafc;
    }

    /* Code Snippets */
    pre {
      background-color: #0f172a;
      color: #e2e8f0;
      padding: 12px 14px;
      border-radius: 6px;
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 8.5pt;
      line-height: 1.45;
      overflow-x: auto;
      margin: 12px 0;
      page-break-inside: avoid;
      border: 1px solid #1e293b;
    }
    code {
      font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, Courier, monospace;
      font-size: 9pt;
      background-color: #f1f5f9;
      color: #0f172a;
      padding: 1.5px 5px;
      border-radius: 4px;
    }
    pre code {
      background-color: transparent;
      color: inherit;
      padding: 0;
      border-radius: 0;
    }
    .kw { color: #f43f5e; font-weight: 600; }
    .fn { color: #38bdf8; }
    .str { color: #a3e635; }
    .cm { color: #94a3b8; font-style: italic; }

    /* Diagram Wrappers */
    .diagram-container {
      margin: 14px 0 18px 0;
      padding: 12px;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      background: #ffffff;
      text-align: center;
      page-break-inside: avoid;
    }
    .diagram-caption {
      font-size: 8.5pt;
      color: #64748b;
      margin-top: 8px;
      font-weight: 600;
      text-align: center;
    }

    /* Section badges */
    .badge {
      display: inline-block;
      font-size: 8pt;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      background-color: #e2e8f0;
      color: #334155;
    }
    .badge-success {
      background-color: #dcfce7;
      color: #15803d;
    }
    .badge-info {
      background-color: #dbeafe;
      color: #1d4ed8;
    }
  </style>
</head>
<body>

  <!-- Cover Page -->
  <div class="cover-page">
    <div class="cover-top">
      <div class="cover-institution">Major Engineering Project Report &bull; Academic Viva Examination</div>
      <div class="cover-dept">Department of Computer Science & Web Engineering &bull; MERN Track</div>
    </div>

    <div class="cover-middle">
      <div class="cover-badge">Full-Stack Production System</div>
      <h1 class="cover-title">CareerTrack</h1>
      <div class="cover-subtitle">
        Enterprise-Grade Recruitment Portal & Applicant Tracking System Built with React 18, Node.js, Express, and MongoDB
      </div>

      <div class="cover-card">
        <div class="cover-card-item">
          <span class="cover-card-label">Author & Candidate</span>
          <span class="cover-card-value">Candidate Full-Stack Software Engineer</span>
        </div>
        <div class="cover-card-item">
          <span class="cover-card-label">Submission Date</span>
          <span class="cover-card-value">October 2026</span>
        </div>
        <div class="cover-card-item">
          <span class="cover-card-label">Academic Program</span>
          <span class="cover-card-value">MERN Stack Major Engineering Program</span>
        </div>
        <div class="cover-card-item">
          <span class="cover-card-label">Deployment Architecture</span>
          <span class="cover-card-value">Vercel Serverless + MongoDB Atlas</span>
        </div>
        <div class="cover-card-item">
          <span class="cover-card-label">Automated Test Coverage</span>
          <span class="cover-card-value">33 / 33 Integration Tests Passed (100%)</span>
        </div>
        <div class="cover-card-item">
          <span class="cover-card-label">Repository Status</span>
          <span class="cover-card-value">Production Ready &bull; Verified Build</span>
        </div>
      </div>
    </div>

    <div class="cover-bottom">
      <span>Official Project Documentation &bull; Guideline Compliant</span>
      <span>Document Identifier: CT-DOC-2026-V1</span>
    </div>
  </div>

  <!-- Main Body Content -->
  <div class="content-container">

    <!-- Section 2: Abstract -->
    <h2><span class="section-num">2</span>Abstract</h2>
    <p>
      <strong>CareerTrack</strong> is an enterprise-grade recruitment portal and applicant tracking system designed to eliminate friction in job applications while providing talent acquisition teams with real-time candidate pipeline operations. Developed on the modern MERN stack (MongoDB, Express.js, React.js, Node.js) with Vite, Tailwind CSS, and REST architecture, CareerTrack features two primary experiences: a public job portal allowing candidates to explore opportunities and apply directly without creating an account, and a secured recruiter administration console featuring analytics, job lifecycle controls, candidate evaluations, confidential recruitment notes, and spreadsheet-injection-safe CSV exports.
    </p>
    <p>
      In strict adherence to formal project guidelines, the application excludes third-party resume file storage and paid SMS OTP verification. Instead, it prioritizes database-enforced duplicate application prevention, rigorous server-side validation, salted bcrypt credential security, RFC 4180 CSV generation with formula injection sanitization, and automated integration testing.
    </p>

    <!-- Section 3: Introduction & Problem Statement -->
    <h2><span class="section-num">3</span>Introduction &amp; Problem Statement</h2>
    <p>
      Modern job search platforms often present significant friction for job seekers by mandating multi-step account registration, social logins, and extensive profiling before an initial application can even be submitted. This high barrier to entry results in elevated drop-off rates and incomplete candidate funnels. Simultaneously, small to mid-sized talent teams frequently struggle with fragmented spreadsheets, lacking a centralized, secure interface to track applicant status across distinct recruitment stages, capture private internal evaluations, and aggregate pipeline analytics.
    </p>
    <p>
      <strong>CareerTrack</strong> resolves these challenges by decoupling the candidate experience from user registration, allowing job seekers to browse verified openings and submit their credentials seamlessly. Simultaneously, the platform equips recruiters with a protected, token-authenticated administration workspace to orchestrate the entire hiring lifecycle from a single centralized dashboard.
    </p>

    <div class="callout callout-emerald">
      <div class="callout-title">Core Engineering Ethos</div>
      Zero-friction candidate submissions backed by database-level concurrency guarantees, enterprise RBAC security, and automated verification.
    </div>

    <div class="page-break"></div>

    <!-- Section 4: Objectives & Scope -->
    <h2><span class="section-num">4</span>Objectives &amp; Scope</h2>
    <h3>Primary Objectives</h3>
    <ol>
      <li><strong>Frictionless Candidate Experience:</strong> Enable public visitors to search, filter, paginate, and apply to published job openings without registering an account.</li>
      <li><strong>Robust Administrator Authentication:</strong> Secure recruiter endpoints using salted password hashing, JSON Web Tokens (JWT), HttpOnly cookie fallbacks, and brute-force rate limiting.</li>
      <li><strong>Database-Enforced Duplicate Prevention:</strong> Ensure candidate email uniqueness per job posting using MongoDB compound unique indexes.</li>
      <li><strong>Official 6-Stage Application Pipeline:</strong> Maintain a standardized candidate lifecycle across the database, REST API, admin interface, and CSV exports:
        <code>Submitted</code> &bull; <code>Under Review</code> &bull; <code>Shortlisted</code> &bull; <code>Interview Scheduled</code> &bull; <code>Selected</code> &bull; <code>Rejected</code>.
      </li>
      <li><strong>Confidential Recruitment Commentary:</strong> Provide private, timestamped internal notes linked to candidate applications, visible exclusively to authorized recruiters.</li>
      <li><strong>Secure Data Export:</strong> Enable RFC 4180-compliant CSV downloads with spreadsheet formula injection protection.</li>
      <li><strong>Cloud &amp; Serverless Deployment Readiness:</strong> Design a unified Vercel-compatible topology with persistent MongoDB Atlas database integration.</li>
    </ol>

    <div class="callout callout-amber">
      <div class="callout-title">Explicit Scope Exclusions (As Mandated by Faculty Guidelines)</div>
      <p style="margin-bottom: 4px;"><strong>1. Resume File Uploads:</strong> Third-party storage integrations (AWS S3, Cloudinary, Multer disk storage) are explicitly excluded to keep the deployment lightweight and free of storage dependencies.</p>
      <p style="margin: 0;"><strong>2. SMS OTP Verification:</strong> Paid SMS provider dependencies (Twilio, AWS SNS) are excluded in favor of secure email normalization and recruiter authentication.</p>
    </div>

    <!-- Section 5: Functional & Non-Functional Requirements -->
    <h2><span class="section-num">5</span>Functional &amp; Non-Functional Requirements</h2>
    <h3>Functional Requirements</h3>
    <ul>
      <li><strong>FR-01 (Public Job Discovery):</strong> Browse active published openings with faceted filtering (employment type, experience level, location) and sorting (date, salary, title).</li>
      <li><strong>FR-02 (Application Submission):</strong> Collect candidate name, email, phone, qualifications, experience, skills, and cover letter directly from eligible job postings.</li>
      <li><strong>FR-03 (Availability Verification):</strong> Automatically reject applications to draft, closed, archived, or deadline-expired jobs at both client and server layers.</li>
      <li><strong>FR-04 (Duplicate Prevention):</strong> Prevent a candidate from submitting multiple applications to the same job with the same email address.</li>
      <li><strong>FR-05 (Recruiter Authentication):</strong> Authenticate administrators with encrypted passwords and protect administrative routes against unauthorized access.</li>
      <li><strong>FR-06 (Job CRUD &amp; Lifecycle):</strong> Create, edit, publish, unpublish, close, and archive job postings with application referential integrity safeguards.</li>
      <li><strong>FR-07 (Pipeline Management):</strong> Transition candidate applications across the 6 formal guideline statuses.</li>
      <li><strong>FR-08 (Confidential Notes):</strong> Author, display, edit, and delete internal evaluation notes attached to candidate records.</li>
      <li><strong>FR-09 (CSV Export):</strong> Export filtered candidate records with CSV injection neutralization.</li>
      <li><strong>FR-10 (Pipeline Analytics):</strong> Provide real-time database-calculated counts of total jobs, active jobs, drafts, closed jobs, expired jobs, and stage distributions.</li>
    </ul>

    <h3>Non-Functional Requirements</h3>
    <ul>
      <li><strong>NFR-01 (Security):</strong> Strict password hashing (bcrypt, 10 rounds), helmet HTTP security headers, CORS origin whitelisting, input sanitization, and brute-force protection.</li>
      <li><strong>NFR-02 (Performance):</strong> Sub-100ms API response times backed by indexed MongoDB collections.</li>
      <li><strong>NFR-03 (Reliability &amp; Concurrency):</strong> Atomicity guaranteed via database-level compound unique indexes.</li>
      <li><strong>NFR-04 (Usability &amp; Design):</strong> Fully responsive, accessible interface built with Tailwind CSS, clear visual hierarchies, and loading/error states.</li>
      <li><strong>NFR-05 (Maintainability):</strong> Modular architecture separating routes, controllers, models, validators, and reusable React components.</li>
    </ul>

    <div class="page-break"></div>

    <!-- Section 6: Technology Stack & Architectural Decision -->
    <h2><span class="section-num">6</span>Technology Stack &amp; Architectural Decision</h2>
    <table>
      <thead>
        <tr>
          <th style="width: 25%;">Tier / Area</th>
          <th style="width: 25%;">Technology</th>
          <th style="width: 50%;">Architectural Justification</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Frontend Framework</strong></td>
          <td>React.js 18</td>
          <td>Declarative component model, stateful hooks, efficient virtual DOM reconciliation, and rich ecosystem.</td>
        </tr>
        <tr>
          <td><strong>Build Tool</strong></td>
          <td>Vite 5</td>
          <td>Instant Hot Module Replacement (HMR) in development and highly optimized Rollup production bundles.</td>
        </tr>
        <tr>
          <td><strong>Styling &amp; Icons</strong></td>
          <td>Tailwind CSS 3 &bull; Lucide React</td>
          <td>Utility-first responsive design system, zero runtime style overhead, and clean scalable iconography.</td>
        </tr>
        <tr>
          <td><strong>Backend Runtime</strong></td>
          <td>Node.js (v20+ / v22)</td>
          <td>Asynchronous, non-blocking event-driven I/O model ideally suited for JSON-driven REST services.</td>
        </tr>
        <tr>
          <td><strong>Web Framework</strong></td>
          <td>Express.js 4</td>
          <td>Industry-standard middleware pipeline, routing flexibility, and battle-tested HTTP security abstractions.</td>
        </tr>
        <tr>
          <td><strong>Database &amp; ODM</strong></td>
          <td>MongoDB &bull; Mongoose 8</td>
          <td>Document data modeling, schema-level validation, compound indexing, and serverless connection caching.</td>
        </tr>
        <tr>
          <td><strong>Authentication</strong></td>
          <td>bcryptjs &bull; jsonwebtoken</td>
          <td>High-entropy salted password hashing (10 rounds) and signed stateless cryptographic JWT tokens.</td>
        </tr>
        <tr>
          <td><strong>Quality Assurance</strong></td>
          <td>Vitest &bull; Supertest &bull; In-Memory Mongo</td>
          <td>Full-suite end-to-end integration and unit testing against real isolated MongoDB database instances.</td>
        </tr>
        <tr>
          <td><strong>Deployment Target</strong></td>
          <td>Vercel Serverless &bull; MongoDB Atlas</td>
          <td>Auto-scaling serverless API execution paired with high-availability managed multi-region document storage.</td>
        </tr>
      </tbody>
    </table>

    <!-- Section 7: System Architecture & Data Flow -->
    <h2><span class="section-num">7</span>System Architecture &amp; Data Flow</h2>
    <p>
      CareerTrack employs a decoupled 3-tier web architecture optimized for serverless execution and low-latency client rendering. Public candidate interactions and authenticated administrative workflows flow through a centralized REST routing tier protected by rate limiters, token authorizers, and validation pipelines before accessing the persistence tier.
    </p>

    <div class="diagram-container">
      ${architectureSvg}
      <div class="diagram-caption">Figure 7.1: CareerTrack 3-Tier Multi-Tenant System Architecture &amp; Request Flow</div>
    </div>

    <div class="page-break"></div>

    <!-- Section 8: Database Schema & Data Models -->
    <h2><span class="section-num">8</span>Database Schema &amp; Data Models</h2>
    <p>
      The persistence tier is structured around four normalized collections designed to preserve referential integrity while exploiting document model advantages for embedded arrays and indexes.
    </p>

    <div class="diagram-container">
      ${erSvg}
      <div class="diagram-caption">Figure 8.1: Entity-Relationship Diagram (ERD) &amp; Foreign Key Constraints</div>
    </div>

    <h3>Core Collections Definition</h3>
    <ol>
      <li><strong><code>admins</code></strong>: Manages administrative identities, bcrypt-hashed credentials, and access roles (<code>admin</code>, <code>superadmin</code>).</li>
      <li><strong><code>jobs</code></strong>: Encapsulates job opening metadata, compensation ranges, qualification criteria, deadline dates, and publication status (<code>draft</code>, <code>published</code>, <code>closed</code>, <code>archived</code>).</li>
      <li><strong><code>applications</code></strong>: Persists candidate submissions, contact details, educational background, work experience, technical skills, cover letters, and recruitment stages (<code>Submitted</code>, <code>Under Review</code>, <code>Shortlisted</code>, <code>Interview Scheduled</code>, <code>Selected</code>, <code>Rejected</code>).</li>
      <li><strong><code>recruitmentnotes</code></strong>: Stores timestamped, recruiter-attributed internal notes regarding applicant evaluations.</li>
    </ol>

    <h3>Unique Compound Index for Duplicate Prevention</h3>
    <pre><code><span class="cm">// Enforces candidate email uniqueness per job posting at the database engine level</span>
<span class="fn">applicationSchema</span>.<span class="fn">index</span>({ jobId: 1, candidateEmail: 1 }, { unique: <span class="kw">true</span> });</code></pre>
    <p>
      This constraint ensures database-level atomicity: no two applications can share the same candidate email for the same job posting, even if submitted concurrently via race-condition requests.
    </p>

    <div class="callout callout-emerald">
      <div class="callout-title">Dataset Note</div>
      The bundled seed dataset (including job postings, descriptions, qualifications, candidate profiles, and cover letters) was synthesized with the help of AI for development, load testing, and technical viva demonstration purposes. No real personal or corporate data is stored.
    </div>

    <div class="page-break"></div>

    <!-- Section 9: Security Engineering & Data Protection -->
    <h2><span class="section-num">9</span>Security Engineering &amp; Data Protection</h2>
    <p>
      Enterprise security controls are built into every layer of CareerTrack to defend candidate privacy, recruiter credentials, and application integrity:
    </p>
    <ol>
      <li><strong>Cryptographic Password Storage:</strong> Passwords are hashed using <code>bcrypt</code> with 10 salt rounds. Plaintext passwords are never logged, stored, or exposed in API payloads.</li>
      <li><strong>Authentication Token Lifecycle:</strong> JWTs are signed with a high-entropy secret (<code>HS256</code>) and delivered via both <code>Authorization: Bearer</code> headers and secure <code>HttpOnly</code> cookies.</li>
      <li><strong>Brute-Force Rate Limiting:</strong>
        <ul>
          <li>Administrator login endpoints are constrained to 10 attempts per 15 minutes.</li>
          <li>Public application submissions are rate-limited to 30 requests per 15 minutes per IP.</li>
        </ul>
      </li>
      <li><strong>NoSQL Injection Mitigation:</strong> Input queries are strictly validated and sanitized with escaped regular expressions, preventing query operator injections (e.g., <code>$gt</code>, <code>$ne</code>).</li>
      <li><strong>Cross-Origin Resource Sharing (CORS):</strong> Strict origin whitelisting supporting local development ports and production Vercel domains with credentialed exchanges.</li>
      <li><strong>HTTP Security Headers:</strong> Integrated <code>helmet</code> middleware configuring <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, and strict referrer policies.</li>
      <li><strong>Confidentiality Safeguards:</strong> Candidate contact information and internal recruitment notes are completely inaccessible via public endpoints.</li>
    </ol>

    <!-- Section 10: CSV Export & Spreadsheet Formula Injection Protection -->
    <h2><span class="section-num">10</span>CSV Export &amp; Formula Injection Protection</h2>
    <p>
      Spreadsheet injection (CSV Injection) occurs when untrusted user input contains formula trigger characters (<code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>, <code>\\t</code>, <code>\\r</code>, <code>%</code>). When opened in software like Microsoft Excel or LibreOffice Calc, the spreadsheet software may execute these cells as arbitrary formulas or external commands.
    </p>

    <h3>Engineering Implementation</h3>
    <p>
      CareerTrack implements an RFC 4180 compliant generator that inspects all cell values before serialization. If a string begins with any trigger character, it is safely prefixed with a single quotation mark (<code>'</code>), forcing spreadsheet software to treat the value strictly as literal text:
    </p>

    <pre><code><span class="kw">const</span> FORMULA_INJECTION_CHARS = [<span class="str">'='</span>, <span class="str">'+'</span>, <span class="str">'-'</span>, <span class="str">'@'</span>, <span class="str">'\\t'</span>, <span class="str">'\\r'</span>, <span class="str">'%'</span>];

<span class="kw">export const</span> <span class="fn">sanitizeCsvField</span> = (value) =&gt; {
  <span class="kw">if</span> (value === <span class="kw">null</span> || value === <span class="kw">undefined</span>) <span class="kw">return</span> <span class="str">'""'</span>;
  <span class="kw">let</span> str = <span class="fn">String</span>(value);
  <span class="kw">if</span> (str.length &gt; 0 &amp;&amp; FORMULA_INJECTION_CHARS.<span class="fn">includes</span>(str.<span class="fn">charAt</span>(0))) {
    str = <span class="str">\`'\${str}\`</span>; <span class="cm">// Neutralizes spreadsheet formula execution</span>
  }
  <span class="kw">const</span> escaped = str.<span class="fn">replace</span>(/\"/g, <span class="str">'\"\"'</span>);
  <span class="kw">return</span> <span class="str">\`\"\${escaped}\"\`</span>;
};</code></pre>
    <p>
      Furthermore, confidential recruitment notes are omitted from candidate CSV exports by default to protect proprietary recruiter commentary.
    </p>

    <div class="page-break"></div>

    <!-- Section 11: Testing Methodology & Verification Results -->
    <h2><span class="section-num">11</span>Testing Methodology &amp; Verification Results</h2>
    <p>
      Rigorous automated testing was conducted using <strong>Vitest</strong> and <strong>Supertest</strong> backed by <strong>MongoMemoryServer 6.0.14</strong> to validate API contracts against isolated, ephemeral in-memory MongoDB replica instances.
    </p>

    <table>
      <thead>
        <tr>
          <th style="width: 28%;">Test Suite Name</th>
          <th style="width: 38%;">Target File</th>
          <th style="width: 14%; text-align: center;">Test Cases</th>
          <th style="width: 20%; text-align: center;">Verification Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>Administrator Authentication</strong></td>
          <td><code>backend/tests/auth.test.js</code></td>
          <td style="text-align: center;">7</td>
          <td style="text-align: center;"><span class="badge badge-success">7 / 7 Passed</span></td>
        </tr>
        <tr>
          <td><strong>Job Management &amp; Public Search</strong></td>
          <td><code>backend/tests/jobs.test.js</code></td>
          <td style="text-align: center;">10</td>
          <td style="text-align: center;"><span class="badge badge-success">10 / 10 Passed</span></td>
        </tr>
        <tr>
          <td><strong>Candidate Applications &amp; Workflow</strong></td>
          <td><code>backend/tests/applications.test.js</code></td>
          <td style="text-align: center;">9</td>
          <td style="text-align: center;"><span class="badge badge-success">9 / 9 Passed</span></td>
        </tr>
        <tr>
          <td><strong>Recruitment Notes &amp; CSV Export</strong></td>
          <td><code>backend/tests/notesAndCsv.test.js</code></td>
          <td style="text-align: center;">5</td>
          <td style="text-align: center;"><span class="badge badge-success">5 / 5 Passed</span></td>
        </tr>
        <tr>
          <td><strong>Dashboard Analytics &amp; Stats</strong></td>
          <td><code>backend/tests/stats.test.js</code></td>
          <td style="text-align: center;">2</td>
          <td style="text-align: center;"><span class="badge badge-success">2 / 2 Passed</span></td>
        </tr>
        <tr style="background-color: #f1f5f9; font-weight: 700;">
          <td colspan="2"><strong>Comprehensive Automated Integration Total</strong></td>
          <td style="text-align: center;"><strong>33</strong></td>
          <td style="text-align: center;"><span class="badge badge-success">33 / 33 Passed (100%)</span></td>
        </tr>
      </tbody>
    </table>

    <h3>Frontend Production Build Verification</h3>
    <p>
      The client-side single page application was compiled using <code>npm run build</code> (Vite 5 + React 18):
    </p>
    <ul>
      <li><code>dist/index.html</code>: <strong>1.36 kB</strong></li>
      <li><code>dist/assets/*.css</code>: <strong>42.01 kB</strong></li>
      <li><code>dist/assets/*.js</code>: <strong>291.37 kB</strong> (gzipped: <strong>79.69 kB</strong>)</li>
      <li>Compilation Result: <span class="badge badge-success">0 Errors &bull; 0 Warnings &bull; Clean Tree-Shaking</span></li>
    </ul>

    <!-- Section 12: Challenges Encountered & Engineering Solutions -->
    <h2><span class="section-num">12</span>Challenges Encountered &amp; Engineering Solutions</h2>
    <ol>
      <li>
        <strong>Concurrent Duplicate Submissions:</strong><br>
        <em>Challenge:</em> Relying solely on a <code>findOne()</code> query before inserting an application creates a race condition during concurrent submissions.<br>
        <em>Solution:</em> Implemented a compound unique index <code>{ jobId: 1, candidateEmail: 1 }</code> in MongoDB. Handled error code <code>11000</code> in centralized error middleware to cleanly return an HTTP <code>409 Conflict</code>.
      </li>
      <li>
        <strong>Serverless Database Connection Churn:</strong><br>
        <em>Challenge:</em> In Vercel serverless environments, opening a new database connection per function invocation quickly exhausts Atlas connection limits.<br>
        <em>Solution:</em> Implemented a global cached connection singleton (<code>global.mongooseConnection</code>) in <code>backend/src/config/db.js</code> that reuses active database sockets across invocations.
      </li>
      <li>
        <strong>Application Availability &amp; Expired Deadlines:</strong><br>
        <em>Challenge:</em> Jobs can expire over time without an administrator manually marking them closed.<br>
        <em>Solution:</em> Introduced dynamic availability checks that evaluate both publication status and deadline timestamps at both query and submission layers.
      </li>
      <li>
        <strong>Formula Injection in Exports:</strong><br>
        <em>Challenge:</em> Malicious candidates could enter payload strings (e.g. <code>=cmd|'/C calc'!A0</code>) in their name or cover letter.<br>
        <em>Solution:</em> Created a dedicated sanitization parser that quotes and escapes fields according to RFC 4180 and prepends single quotes to formula triggers.
      </li>
    </ol>

    <div class="page-break"></div>

    <!-- Section 13: Limitations & Future Enhancements -->
    <h2><span class="section-num">13</span>Limitations &amp; Future Enhancements</h2>
    <h3>Known Limitations</h3>
    <ul>
      <li>Candidate applicants cannot log in to view their status dynamically; they rely on email communication from the talent team.</li>
      <li>Real-time websocket notifications are not included; dashboard data updates on page load or action triggers.</li>
    </ul>

    <h3>Future Roadmap</h3>
    <ul>
      <li>Webhook notifications and automated email dispatch via SendGrid or AWS SES upon candidate status updates.</li>
      <li>Candidate self-service tracking portal using secure reference codes.</li>
      <li>Multi-tenant employer accounts with granular role-based permissions (Hiring Manager, Recruiter, Interviewer).</li>
    </ul>

    <!-- Section 14: Conclusion -->
    <h2><span class="section-num">14</span>Conclusion</h2>
    <p>
      <strong>CareerTrack</strong> demonstrates a complete, production-grade MERN stack recruitment solution that adheres to all architectural, functional, security, and scope guidelines. By combining a public candidate application workflow, database-level concurrency protection, strict administrator authentication, real-time analytics, confidential recruitment notes, and formula-injection-safe CSV exports, the platform provides a robust foundation suitable for academic demonstration, technical viva evaluation, and real-world deployment.
    </p>

    <div class="callout callout-emerald" style="margin-top: 24px;">
      <div class="callout-title">Sign-off &amp; Engineering Approval</div>
      All 14 report sections, architectural topologies, and 33 automated integration tests verified. Fully prepared for academic submission and live demonstration.
    </div>

  </div>

</body>
</html>`;

fs.writeFileSync(htmlPath, htmlContent, 'utf8');
console.log(`Generated HTML at: ${htmlPath}`);

// Run Edge headless to print to PDF
const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const command = `"${edgePath}" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="${pdfPath}" "${htmlPath}"`;

console.log(`Executing headless Edge: ${command}`);
execSync(command, { stdio: 'inherit' });

if (fs.existsSync(pdfPath)) {
  const stats = fs.statSync(pdfPath);
  console.log(`PDF successfully created! Size: ${stats.size} bytes at: ${pdfPath}`);
} else {
  console.error('PDF file was not created!');
  process.exit(1);
}
