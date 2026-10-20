import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Job } from '../src/models/Job.js';
import { Application } from '../src/models/Application.js';
import { APPLICATION_STATUSES } from '../src/utils/constants.js';

describe('Candidate Application Management & Workflow APIs', () => {
  let adminToken;
  let activeJob;
  let closedJob;
  let expiredJob;
  let otherActiveJob;

  beforeEach(async () => {
    // 1. Create Admin
    const admin = await Admin.create({
      name: 'HR Lead',
      email: 'hr@careertrack.local',
      password: 'SecureHRPassword123!',
      role: 'admin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'hr@careertrack.local', password: 'SecureHRPassword123!' });
    adminToken = loginRes.body.data.token;

    // 2. Create Active Job
    activeJob = await Job.create({
      title: 'Senior Full Stack Engineer',
      company: 'TechCorp Labs',
      location: 'San Francisco, CA',
      employmentType: 'Full-time',
      experienceLevel: 'Senior Level',
      responsibilities: ['Build features'],
      qualifications: ['B.S. CS'],
      requiredSkills: ['React', 'Node.js', 'MongoDB'],
      status: 'published',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days future
    });

    // 3. Create Other Active Job
    otherActiveJob = await Job.create({
      title: 'DevOps Engineer',
      company: 'TechCorp Labs',
      location: 'Remote',
      employmentType: 'Full-time',
      experienceLevel: 'Mid Level',
      responsibilities: ['CI/CD'],
      qualifications: ['Docker/K8s'],
      requiredSkills: ['Docker', 'AWS'],
      status: 'published',
      deadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    });

    // 4. Create Closed Job
    closedJob = await Job.create({
      title: 'Closed Position',
      company: 'TechCorp Labs',
      location: 'San Francisco, CA',
      employmentType: 'Full-time',
      experienceLevel: 'Mid Level',
      responsibilities: ['Task 1'],
      qualifications: ['Qual 1'],
      requiredSkills: ['Skill 1'],
      status: 'closed',
    });

    // 5. Create Expired Job
    expiredJob = await Job.create({
      title: 'Expired Position',
      company: 'TechCorp Labs',
      location: 'San Francisco, CA',
      employmentType: 'Full-time',
      experienceLevel: 'Mid Level',
      responsibilities: ['Task 1'],
      qualifications: ['Qual 1'],
      requiredSkills: ['Skill 1'],
      status: 'published',
      deadline: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days in past
    });
  });

  describe('Candidate Application Submission', () => {
    const validCandidateData = {
      candidateName: 'Jane Doe',
      candidateEmail: 'jane.doe@example.com',
      candidatePhone: '+1 (555) 234-5678',
      educationalQualifications: 'B.S. Computer Science, Stanford University (2021)',
      experience: '3 years of full-stack engineering with React, Node.js, and MongoDB.',
      technicalSkills: ['React', 'Node.js', 'Express', 'MongoDB'],
      coverLetter: 'I am highly interested in the Senior Full Stack Engineer role at TechCorp Labs.',
    };

    it('POST /api/applications - should submit candidate application without requiring login', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({
          jobId: activeJob._id.toString(),
          ...validCandidateData,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('applicationId');
      expect(res.body.data.status).toBe('Submitted'); // Default initial status
      expect(res.body.data.candidateEmail).toBe('jane.doe@example.com');
    });

    it('POST /api/applications - should enforce duplicate prevention for same email and job', async () => {
      // First submission
      await request(app)
        .post('/api/applications')
        .send({
          jobId: activeJob._id.toString(),
          ...validCandidateData,
        });

      // Attempt duplicate submission with same email (even with different case/spacing)
      const duplicateRes = await request(app)
        .post('/api/applications')
        .send({
          jobId: activeJob._id.toString(),
          ...validCandidateData,
          candidateEmail: '  JANE.DOE@example.com ',
        });

      expect(duplicateRes.status).toBe(409); // Conflict
      expect(duplicateRes.body.success).toBe(false);
      expect(duplicateRes.body.message).toMatch(/already.*submitted/i);
    });

    it('POST /api/applications - should allow same candidate email to apply to a different job', async () => {
      // First job submission
      await request(app)
        .post('/api/applications')
        .send({
          jobId: activeJob._id.toString(),
          ...validCandidateData,
        });

      // Second job submission with same email
      const secondRes = await request(app)
        .post('/api/applications')
        .send({
          jobId: otherActiveJob._id.toString(),
          ...validCandidateData,
        });

      expect(secondRes.status).toBe(201);
      expect(secondRes.body.success).toBe(true);
    });

    it('POST /api/applications - should reject application to a closed job', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({
          jobId: closedJob._id.toString(),
          ...validCandidateData,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/closed/i);
    });

    it('POST /api/applications - should reject application to an expired job', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({
          jobId: expiredJob._id.toString(),
          ...validCandidateData,
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/deadline.*passed/i);
    });

    it('POST /api/applications - should reject missing required fields with 400', async () => {
      const res = await request(app)
        .post('/api/applications')
        .send({
          jobId: activeJob._id.toString(),
          candidateName: 'Jane Doe',
          // Missing email, phone, etc.
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('Administrative Application Review & Status Updates', () => {
    let application;

    beforeEach(async () => {
      application = await Application.create({
        jobId: activeJob._id,
        candidateName: 'Alex Mercer',
        candidateEmail: 'alex.mercer@example.org',
        candidatePhone: '+1 (555) 789-0123',
        educationalQualifications: 'B.S. Software Engineering',
        experience: '4 years backend development',
        technicalSkills: ['Node.js', 'Express', 'MongoDB'],
        coverLetter: 'Excited about CareerTrack opportunity.',
        status: 'Submitted',
      });
    });

    it('GET /api/admin/applications - should list applications for admin', async () => {
      const res = await request(app)
        .get('/api/admin/applications')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].candidateName).toBe('Alex Mercer');
      expect(res.body.data[0].jobId.title).toBe('Senior Full Stack Engineer');
    });

    it('PATCH /api/admin/applications/:id/status - should update status through all 6 guideline statuses', async () => {
      for (const targetStatus of APPLICATION_STATUSES) {
        const res = await request(app)
          .patch(`/api/admin/applications/${application._id}/status`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ status: targetStatus });

        expect(res.status).toBe(200);
        expect(res.body.data.status).toBe(targetStatus);
      }
    });

    it('PATCH /api/admin/applications/:id/status - should reject non-guideline status with 400', async () => {
      const res = await request(app)
        .patch(`/api/admin/applications/${application._id}/status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: 'InvalidCustomStatus' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });
});
