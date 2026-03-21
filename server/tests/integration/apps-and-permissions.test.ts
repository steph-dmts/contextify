import request from 'supertest';
import { app } from '../setup';
import { createTestUser, createTestApp, getContextByName, grantPermission, createTestIdentity } from '../helpers';

describe('Applications and Permissions', () => {
  describe('Applications', () => {
    it('should register an app and return the plaintext API key', async () => {
      const { token } = await createTestUser();

      const res = await request(app)
        .post('/api/v1/applications')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'My App', description: 'Test app' });

      expect(res.status).toBe(201);
      expect(res.body.data.name).toBe('My App');
      expect(res.body.data.apiKey).toBeDefined();
      expect(res.body.data.apiKey.startsWith('ctx_')).toBe(true);
    });

    it('should list apps without exposing API keys', async () => {
      const { token } = await createTestUser();
      await createTestApp(token, 'App One');
      await createTestApp(token, 'App Two');

      const res = await request(app)
        .get('/api/v1/applications')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(2);
      // the list endpoint should not return plaintext keys
      for (const a of res.body.data) {
        expect(a.apiKey).toBeUndefined();
        expect(a.api_key_hash).toBeUndefined();
      }
    });

    it('should authenticate with a valid API key on an API-key-protected route', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Test', lastName: 'User' });
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(200);
    });

    it('should return 401 for an invalid API key', async () => {
      const { userId } = await createTestUser();

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', 'ctx_completelyfakeapikey1234567890');

      expect(res.status).toBe(401);
    });
  });

  describe('Permissions', () => {
    it('should grant an app access to a context', async () => {
      const { token } = await createTestUser();
      const { applicationId } = await createTestApp(token);
      const legal = await getContextByName(token, 'legal');

      const res = await request(app)
        .post('/api/v1/permissions')
        .set('Authorization', `Bearer ${token}`)
        .send({ applicationId, contextId: legal.id });

      expect(res.status).toBe(201);
      expect(res.body.data.application_id).toBe(applicationId);
      expect(res.body.data.context_id).toBe(legal.id);
    });

    it('should list permissions with app name and context name', async () => {
      const { token } = await createTestUser();
      const { applicationId } = await createTestApp(token, 'PermTest App');
      const legal = await getContextByName(token, 'legal');
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get('/api/v1/permissions')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.data.length).toBe(1);
      expect(res.body.data[0].app_name).toBe('PermTest App');
      expect(res.body.data[0].context_name).toBe('legal');
    });

    it('should revoke a permission so it no longer appears in the list', async () => {
      const { token } = await createTestUser();
      const { applicationId } = await createTestApp(token);
      const legal = await getContextByName(token, 'legal');
      const perm = await grantPermission(token, applicationId, legal.id);

      const revoke = await request(app)
        .delete(`/api/v1/permissions/${perm.id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(revoke.status).toBe(204);

      const list = await request(app)
        .get('/api/v1/permissions')
        .set('Authorization', `Bearer ${token}`);
      expect(list.body.data.length).toBe(0);
    });

    it('should return 404 when granting permission for a non-existent app', async () => {
      const { token } = await createTestUser();
      const legal = await getContextByName(token, 'legal');

      const res = await request(app)
        .post('/api/v1/permissions')
        .set('Authorization', `Bearer ${token}`)
        .send({
          applicationId: '00000000-0000-0000-0000-000000000000',
          contextId: legal.id,
        });

      expect(res.status).toBe(404);
    });
  });
});
