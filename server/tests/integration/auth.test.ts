import request from 'supertest';
import { app } from '../setup';
import { createTestUser } from '../helpers';

describe('Auth', () => {
  it('should register a new user and return a token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'alice@example.com', password: 'password123', name: 'Alice' });

    expect(res.status).toBe(201);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('alice@example.com');
    expect(res.body.data.user.name).toBe('Alice');
    expect(res.body.data.user.password_hash).toBeUndefined();
  });

  it('should login with correct credentials and return a token', async () => {
    await createTestUser('bob@example.com', 'password123');

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'bob@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('bob@example.com');
  });

  it('should accept a valid token on a protected route', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .get('/api/v1/contexts')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
  });

  it('should return 409 when registering with a duplicate email', async () => {
    await createTestUser('dup@example.com', 'password123');

    const res = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'dup@example.com', password: 'password123', name: 'Dup' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('should return 401 when logging in with wrong password', async () => {
    await createTestUser('wrong@example.com', 'password123');

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'wrong@example.com', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  it('should return 401 when no token is provided', async () => {
    const res = await request(app).get('/api/v1/contexts');

    expect(res.status).toBe(401);
  });

  it('should return 401 when a garbage token is provided', async () => {
    const res = await request(app)
      .get('/api/v1/contexts')
      .set('Authorization', 'Bearer totally.not.a.real.token');

    expect(res.status).toBe(401);
  });
});
