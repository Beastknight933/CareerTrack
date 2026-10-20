import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Admin } from '../src/models/Admin.js';
import { Job } from '../src/models/Job.js';
import { Application } from '../src/models/Application.js';

describe('Recruitment Dashboard Analytics API', () => {
  let adminToken;

  beforeEach(async () => {
    // 1. Create Admin
    await Admin.create({
      name: 'Director of Talent',
      email: 'director@careertrack.local',
      password: 'DirectorPassword123!',
      role: 'superadmin',
      isActive: true,
    });

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'director@careertrack.local', password: 'DirectorPassword123!' });
    adminToken = loginRes.body.data.token;

    // 2. Create Active Job
    const job1 = await Job.create({
      title: 'Active Job 1',
      company: 'Company A',
      location: 'NY',
      employmentType: 'Full-time',
      experienceLevel: 'Mid Level',
      responsibilities: ['Responsibility 1'],
      qualifications: ['Qualification 1'],
      requiredSkills: ['Skill 1'],
      status: 'published',
      deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    });

    // 3. Create Draft Job
    await Job.create({
      title: 'Draft Job',
      company: 'Company B',
      location: 'SF',
      employmentType: 'Part-time',
      experienceLevel: 'Entry Level',
      responsibilities: ['Responsibility 1'],
      qualifications: ['Qualification 1'],
      requiredSkills: ['Skill 1'],
      status: 'draft',
    });

    // 4. Create Closed Job
    await Job.create({
      title: 'Closed Job',
      company: 'Company C',
      location: 'Austin',
      employmentType: 'Contract',
      experienceLevel: 'Senior Level',
      responsibilities: ['Responsibility 1'],
      qualifications: ['Qualification 1'],
      requiredSkills: ['Skill 1'],
      status: 'closed',
    });

    // 5. Create Expired Job
    await Job.create({
      title: 'Expired Job',
      company: 'Company D',
      location: 'Seattle',
      employmentType: 'Full-time',
      experienceLevel: 'Senior Level',
      responsibilities: ['Responsibility 1'],
      qualifications: ['Qualification 1'],
      requiredSkills: ['Skill 1'],
      status: 'published',
      deadline: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    });

    // 6. Create Applications with various statuses
    await Application.create({
      jobId: job1._id,
      candidateName: 'Candidate One',
      candidateEmail: 'c1@example.com',
      candidatePhone: '+1 555-0001',
      educationalQualifications: 'B.S. CS',
      experience: '2 years',
      technicalSkills: ['JavaScript'],
      coverLetter: 'Hello from candidate one here.',
      status: 'Submitted',
    });

    await Application.create({
      jobId: job1._id,
      candidateName: 'Candidate Two',
      candidateEmail: 'c2@example.com',
      candidatePhone: '+1 555-0002',
      educationalQualifications: 'B.S. CS',
      experience: '4 years',
      technicalSkills: ['JavaScript', 'React'],
      coverLetter: 'Hello from candidate two here.',
      status: 'Shortlisted',
    });
  });

  it('GET /api/admin/stats - should require authentication', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('GET /api/admin/stats - should calculate real job counts and application breakdowns', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);

    const stats = res.body.data;
    expect(stats.jobs.total).toBe(4);
    expect(stats.jobs.active).toBe(1);
    expect(stats.jobs.draft).toBe(1);
    expect(stats.jobs.closed).toBe(1);
    expect(stats.jobs.expired).toBe(1);

    expect(stats.applications.total).toBe(2);
    expect(stats.applications.statusBreakdown.Submitted).toBe(1);
    expect(stats.applications.statusBreakdown.Shortlisted).toBe(1);
    expect(stats.applications.statusBreakdown['Under Review']).toBe(0);
    expect(stats.applications.statusBreakdown['Interview Scheduled']).toBe(0);
    expect(stats.applications.statusBreakdown.Selected).toBe(0);
    expect(stats.applications.statusBreakdown.Rejected).toBe(0);

    expect(stats.recentApplications.length).toBe(2);
  });
});
