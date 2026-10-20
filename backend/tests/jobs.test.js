import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Job } from '../src/models/Job.js';

describe('Job Management & Public Search APIs', () => {
  let adminToken;
  let publishedJobId;

  beforeEach(async () => {
    // 1. Create Admin & obtain token
    const admin = await Admin.create({
      name: 'Talent Admin',
      email: 'recruiter@careertrack.local',
      password: 'RecruiterSecure123!',
      role: 'admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'recruiter@careertrack.local',
        password: 'RecruiterSecure123!',
      });
    adminToken = loginRes.body.data.token;

    // 2. Create sample jobs with different states
    const activeJob = await Job.create({
      title: 'Senior Software Engineer',
      company: 'Apex Innovations',
      location: 'San Francisco, CA',
      employmentType: 'Full-time',
      experienceLevel: 'Senior Level',
      salaryRange: { min: 140000, max: 180000, currency: 'USD', isDisclosed: true },
      responsibilities: ['Build scalable APIs'],
      qualifications: ['5+ years Node.js'],
      requiredSkills: ['Node.js', 'React', 'MongoDB'],
      status: 'published',
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days in future
    });
    publishedJobId = activeJob._id.toString();

    // Draft job
    await Job.create({
      title: 'Draft Product Manager',
      company: 'Apex Innovations',
      location: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid Level',
      responsibilities: ['Roadmap planning'],
      qualifications: ['3+ years PM experience'],
      requiredSkills: ['Agile', 'Jira'],
      status: 'draft',
    });

    // Closed job
    await Job.create({
      title: 'Closed Designer Role',
      company: 'DesignFlow',
      location: 'New York, NY',
      employmentType: 'Contract',
      experienceLevel: 'Entry Level',
      responsibilities: ['Wireframing'],
      qualifications: ['Figma skills'],
      requiredSkills: ['Figma'],
      status: 'closed',
    });

    // Expired job
    await Job.create({
      title: 'Expired QA Engineer',
      company: 'Apex Innovations',
      location: 'Austin, TX',
      employmentType: 'Part-time',
      experienceLevel: 'Entry Level',
      responsibilities: ['Run manual tests'],
      qualifications: ['Attention to detail'],
      requiredSkills: ['QA', 'Postman'],
      status: 'published',
      deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days in past
    });
  });

  describe('Public Job Portal Endpoints', () => {
    it('GET /api/jobs - should only return published, non-archived jobs with active deadlines', async () => {
      const res = await request(app).get('/api/jobs');

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBe(1); // Only activeJob qualifies!
      expect(res.body.data[0].title).toBe('Senior Software Engineer');
      expect(res.body.data[0].isAcceptingApplications).toBe(true);
    });

    it('GET /api/jobs - should filter by keyword search (title, company, location)', async () => {
      const res = await request(app).get('/api/jobs?search=Apex');

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].company).toBe('Apex Innovations');
    });

    it('GET /api/jobs - should filter by employmentType', async () => {
      const res = await request(app).get('/api/jobs?employmentType=Full-time');
      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);

      const emptyRes = await request(app).get('/api/jobs?employmentType=Internship');
      expect(emptyRes.status).toBe(200);
      expect(emptyRes.body.data.length).toBe(0);
    });

    it('GET /api/jobs/:id - should return single published job', async () => {
      const res = await request(app).get(`/api/jobs/${publishedJobId}`);

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe('Senior Software Engineer');
      expect(res.body.data.company).toBe('Apex Innovations');
    });

    it('GET /api/jobs/:id - should return 404 for draft or closed jobs on public endpoint', async () => {
      const draftJob = await Job.findOne({ status: 'draft' });
      const res = await request(app).get(`/api/jobs/${draftJob._id}`);

      expect(res.status).toBe(404);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Administrative Job Management Endpoints', () => {
    it('GET /api/admin/jobs - should require authentication', async () => {
      const res = await request(app).get('/api/admin/jobs');
      expect(res.status).toBe(401);
    });

    it('GET /api/admin/jobs - should return all jobs including drafts and closed to admin', async () => {
      const res = await request(app)
        .get('/api/admin/jobs')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(4);
      expect(res.body.pagination.total).toBe(4);
    });

    it('POST /api/admin/jobs - should allow admin to create a new job posting', async () => {
      const newJobData = {
        title: 'Backend Node.js Architect',
        company: 'CloudScale',
        location: 'Seattle, WA',
        employmentType: 'Full-time',
        experienceLevel: 'Senior Level',
        salaryRange: { min: 150000, max: 195000, currency: 'USD', isDisclosed: true },
        responsibilities: ['Architect microservices', 'Oversee security'],
        qualifications: ['7+ years experience'],
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Docker'],
        status: 'published',
      };

      const res = await request(app)
        .post('/api/admin/jobs')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(newJobData);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe('Backend Node.js Architect');
    });

    it('PATCH /api/admin/jobs/:id/status - should update status from published to closed', async () => {
      const res = await request(app)
        .patch(`/api/admin/jobs/${publishedJobId}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'closed' });

      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('closed');

      // Verify job is now excluded from public listings
      const publicRes = await request(app).get('/api/jobs');
      expect(publicRes.body.data.length).toBe(0);
    });

    it('DELETE /api/admin/jobs/:id - should delete or archive job', async () => {
      const res = await request(app)
        .delete(`/api/admin/jobs/${publishedJobId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });
  });
});
