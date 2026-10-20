import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Job } from '../src/models/Job.js';
import { Application } from '../src/models/Application.js';

describe('Recruitment Notes & CSV Export APIs', () => {
  let adminToken;
  let application;
  let job;

  beforeEach(async () => {
    // 1. Create Admin
    const admin = await Admin.create({
      name: 'Talent Lead',
      email: 'lead@careertrack.local',
      password: 'LeadPassword123!',
      role: 'admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'lead@careertrack.local', password: 'LeadPassword123!' });
    adminToken = loginRes.body.data.token;

    // 2. Create Job
    job = await Job.create({
      title: 'Security Engineer',
      company: 'Securify',
      location: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Senior Level',
      responsibilities: ['Threat Modeling'],
      qualifications: ['Security experience'],
      requiredSkills: ['OWASP', 'Node.js'],
      status: 'published',
    });

    // 3. Create Application (with a formula injection test string in candidate name and cover letter!)
    application = await Application.create({
      jobId: job._id,
      candidateName: '=cmd|\'/C calc\'!A0', // Potential CSV formula injection attempt
      candidateEmail: 'sec.candidate@example.com',
      candidatePhone: '+1 (555) 321-4321',
      educationalQualifications: 'B.S. Cyber Security',
      experience: '+5 years in AppSec',
      technicalSkills: ['OWASP', 'PenTesting'],
      coverLetter: '@HYPERLINK("http://malicious.site")',
      status: 'Shortlisted',
    });
  });

  describe('Internal Recruitment Notes', () => {
    it('POST /api/admin/applications/:id/notes - should allow admin to add note', async () => {
      const res = await request(app)
        .post(`/api/admin/applications/${application._id}/notes`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          content: 'Candidate has outstanding security certifications. Scheduled for team interview.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.content).toMatch(/security certifications/);
      expect(res.body.data.adminName).toBe('Talent Lead');
    });

    it('GET /api/admin/applications/:id/notes - should list notes for application', async () => {
      // Add a note first
      await request(app)
        .post(`/api/admin/applications/${application._id}/notes`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ content: 'First internal note' });

      const res = await request(app)
        .get(`/api/admin/applications/${application._id}/notes`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].content).toBe('First internal note');
    });

    it('Public requests to recruitment notes should be rejected with 401', async () => {
      const res = await request(app).get(`/api/admin/applications/${application._id}/notes`);
      expect(res.status).toBe(401);
    });
  });

  describe('CSV Export & Formula Injection Prevention', () => {
    it('GET /api/admin/applications/export/csv - should require admin auth', async () => {
      const res = await request(app).get('/api/admin/applications/export/csv');
      expect(res.status).toBe(401);
    });

    it('GET /api/admin/applications/export/csv - should export CSV and sanitize formula injection characters', async () => {
      const res = await request(app)
        .get('/api/admin/applications/export/csv')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toMatch(/text\/csv/);
      expect(res.headers['content-disposition']).toMatch(/attachment; filename="careertrack-applications/);

      const csvText = res.text;
      // Ensure candidate name starting with '=' was sanitized by prefixing with a single quote
      expect(csvText).toContain("'=cmd|'/C calc'!A0");
      // Ensure cover letter starting with '@' was sanitized
      expect(csvText).toContain("'@HYPERLINK(\"\"http://malicious.site\"\")");
      // Ensure header row is present
      expect(csvText).toContain('"Candidate Name","Email","Phone"');
    });
  });
});
