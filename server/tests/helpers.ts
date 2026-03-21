import request from 'supertest';
import { app } from './setup';

export async function createTestUser(email = 'test@example.com', password = 'password123') {
  const res = await request(app)
    .post('/api/v1/auth/register')
    .send({ email, password, name: 'Test User' });
  return { token: res.body.data.token, userId: res.body.data.user.id };
}

export async function createTestApp(token: string, name = 'Test App') {
  const res = await request(app)
    .post('/api/v1/applications')
    .set('Authorization', `Bearer ${token}`)
    .send({ name, description: 'A test application' });
  return { apiKey: res.body.data.apiKey, applicationId: res.body.data.id };
}

export async function grantPermission(token: string, applicationId: string, contextId: string) {
  const res = await request(app)
    .post('/api/v1/permissions')
    .set('Authorization', `Bearer ${token}`)
    .send({ applicationId, contextId });
  return res.body.data;
}

export async function createTestIdentity(
  token: string,
  contextId: string,
  attributes: object,
  locale = 'en',
) {
  const res = await request(app)
    .post('/api/v1/identities')
    .set('Authorization', `Bearer ${token}`)
    .send({ contextId, attributes, locale });
  return res.body.data;
}

export async function getContextByName(token: string, name: string) {
  const res = await request(app)
    .get('/api/v1/contexts')
    .set('Authorization', `Bearer ${token}`);
  const ctx = res.body.data.find((c: any) => c.name === name);
  return ctx;
}
