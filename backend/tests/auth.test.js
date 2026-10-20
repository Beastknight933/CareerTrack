import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { Admin } from '../src/models/Admin.js';

describe('Administrator Authentication API', () => {
  beforeEach(async () => {
    // Create a known admin user
    await Admin.create({
      name: 'System Admin',
      email: 'admin@careertrack.local',
      password: 'AdminPassword123!',
      role: 'superadmin',
      isActive: true,
    });
  });

  it('POST /api/auth/login - should authenticate valid admin and return JWT token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@careertrack.local',
        password: 'AdminPassword123!',
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('token');
    expect(res.body.data.admin).toHaveProperty('email', 'admin@careertrack.local');
    expect(res.body.data.admin).not.toHaveProperty('password');
  });

  it('POST /api/auth/login - should reject invalid password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@careertrack.local',
        password: 'WrongPassword!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/invalid/i);
  });

  it('POST /api/auth/login - should reject non-existent admin email with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@careertrack.local',
        password: 'AdminPassword123!',
      });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/login - should reject missing email with 400 validation error', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        password: 'AdminPassword123!',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/auth/me - should reject request without token with 401', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('GET /api/auth/me - should return admin profile when authenticated', async () => {
    // 1. Login to get token
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@careertrack.local',
        password: 'AdminPassword123!',
      });

    const token = loginRes.body.data.token;

    // 2. Fetch /me
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.success).toBe(true);
    expect(meRes.body.data.admin.email).toBe('admin@careertrack.local');
  });

  it('POST /api/auth/logout - should return 200 and clear session', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});
