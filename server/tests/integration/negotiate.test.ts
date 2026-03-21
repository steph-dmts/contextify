import request from 'supertest';
import { app } from '../setup';
import {
  createTestUser,
  createTestApp,
  createTestIdentity,
  getContextByName,
  grantPermission,
} from '../helpers';

describe('Identity Negotiation', () => {
  let token: string;
  let userId: string;
  let apiKey: string;
  let applicationId: string;

  beforeEach(async () => {
    const user = await createTestUser();
    token = user.token;
    userId = user.userId;

    const legal = await getContextByName(token, 'legal');
    const professional = await getContextByName(token, 'professional');
    const social = await getContextByName(token, 'social');

    await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
      dateOfBirth: '1990-01-01',
    });
    await createTestIdentity(token, professional.id, {
      displayName: 'Alice S.',
      title: 'Engineer',
      organization: 'Acme Corp',
    });
    await createTestIdentity(token, social.id, {
      nickname: 'ally',
      bio: 'hello world',
    });

    const appResult = await createTestApp(token);
    apiKey = appResult.apiKey;
    applicationId = appResult.applicationId;

    // grant legal + professional but NOT social
    await grantPermission(token, applicationId, legal.id);
    await grantPermission(token, applicationId, professional.id);
  });

  it('should resolve fields from a single permitted context', async () => {
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', apiKey)
      .send({ fields_needed: ['first_name', 'last_name'], purpose: 'verification' });

    expect(res.status).toBe(200);
    expect(res.body.data.resolved.first_name).toBe('Alice');
    expect(res.body.data.resolved.last_name).toBe('Smith');
    expect(res.body.data.sources.first_name).toBe('legal');
    expect(res.body.data.missing).toEqual([]);
  });

  it('should resolve fields spanning multiple permitted contexts', async () => {
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', apiKey)
      .send({ fields_needed: ['full_name', 'title', 'organization'], purpose: 'onboarding' });

    expect(res.status).toBe(200);
    expect(res.body.data.resolved.full_name).toBeDefined();
    expect(res.body.data.resolved.title).toBe('Engineer');
    expect(res.body.data.resolved.organization).toBe('Acme Corp');
    expect(res.body.data.sources.full_name).toBe('legal');
    expect(res.body.data.sources.title).toBe('professional');
  });

  it('should put non-permitted fields in missing and permitted ones in resolved', async () => {
    // bio exists in social (not permitted) and professional (permitted)
    // pronouns only in social (not permitted)
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', apiKey)
      .send({ fields_needed: ['first_name', 'pronouns'], purpose: 'profile' });

    expect(res.status).toBe(200);
    expect(res.body.data.resolved.first_name).toBe('Alice');
    expect(res.body.data.missing).toContain('pronouns');
  });

  it('should return everything in missing when app has no permissions at all', async () => {
    // create a second app with zero permissions
    const noPermApp = await createTestApp(token, 'No Perms App');

    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', noPermApp.apiKey)
      .send({ fields_needed: ['first_name', 'title'], purpose: 'test' });

    expect(res.status).toBe(200);
    expect(Object.keys(res.body.data.resolved).length).toBe(0);
    expect(res.body.data.missing).toContain('first_name');
    expect(res.body.data.missing).toContain('title');
  });

  it('should put unmapped fields in missing', async () => {
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', apiKey)
      .send({ fields_needed: ['shoe_size', 'favourite_colour'], purpose: 'survey' });

    expect(res.status).toBe(200);
    expect(res.body.data.missing).toContain('shoe_size');
    expect(res.body.data.missing).toContain('favourite_colour');
  });

  it('should return 400 when fields_needed is empty', async () => {
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .set('X-API-Key', apiKey)
      .send({ fields_needed: [], purpose: 'test' });

    expect(res.status).toBe(400);
  });

  it('should return 401 when no API key is provided', async () => {
    const res = await request(app)
      .post(`/api/v1/users/${userId}/negotiate`)
      .send({ fields_needed: ['first_name'], purpose: 'test' });

    expect(res.status).toBe(401);
  });
});
