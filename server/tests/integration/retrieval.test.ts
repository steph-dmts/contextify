import request from 'supertest';
import { app } from '../setup';
import {
  createTestUser,
  createTestApp,
  createTestIdentity,
  getContextByName,
  grantPermission,
} from '../helpers';

describe('Context-aware Retrieval', () => {
  describe('Core retrieval', () => {
    it('should return identity attributes when app has permission', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(200);
      expect(res.body.data.context).toBe('legal');
      expect(res.body.data.attributes.firstName).toBe('Alice');
      expect(res.body.data.attributes.lastName).toBe('Smith');
    });

    it('should return 403 when app does not have permission for the context', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });
      const { apiKey } = await createTestApp(token);
      // no permission granted

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(403);
    });

    it('should enforce permission changes immediately (grant then revoke)', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });
      const { apiKey, applicationId } = await createTestApp(token);

      // grant and verify access
      const perm = await grantPermission(token, applicationId, legal.id);
      const granted = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);
      expect(granted.status).toBe(200);

      // revoke and verify denial
      await request(app)
        .delete(`/api/v1/permissions/${perm.id}`)
        .set('Authorization', `Bearer ${token}`);

      const denied = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);
      expect(denied.status).toBe(403);
    });

    it('should return 404 when requesting identity for a user that has none', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(404);
    });
  });

  describe('Cross-user isolation', () => {
    it('should deny access when app tries to retrieve a different users identity', async () => {
      const userA = await createTestUser('alice@example.com', 'password123');
      const userB = await createTestUser('bob@example.com', 'password123');

      const legal = await getContextByName(userA.token, 'legal');
      await createTestIdentity(userA.token, legal.id, { firstName: 'Alice', lastName: 'A' });

      // app is owned by userA, permision granted for userA
      const { apiKey, applicationId } = await createTestApp(userA.token);
      await grantPermission(userA.token, applicationId, legal.id);

      // try to fetch userB's identity with userA's app
      const res = await request(app)
        .get(`/api/v1/users/${userB.userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(403);
    });
  });

  describe('Locale / Accept-Language', () => {
    it('should return the French identity when Accept-Language is fr', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' }, 'en');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Dupont' }, 'fr');
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey)
        .set('Accept-Language', 'fr');

      expect(res.status).toBe(200);
      expect(res.body.data.locale).toBe('fr');
      expect(res.body.data.attributes.lastName).toBe('Dupont');
    });

    it('should fall back to English when requested locale does not exist', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' }, 'en');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Dupont' }, 'fr');
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey)
        .set('Accept-Language', 'ja');

      expect(res.status).toBe(200);
      expect(res.body.data.locale).toBe('en');
    });

    it('should return the default locale when no Accept-Language header is sent', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' }, 'en');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Dupont' }, 'fr');
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      const res = await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      expect(res.status).toBe(200);
      expect(res.body.data.locale).toBe('en');
    });
  });

  describe('Audit logging', () => {
    it('should log a granted entry after successful retrieval', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });
      const { apiKey, applicationId } = await createTestApp(token);
      await grantPermission(token, applicationId, legal.id);

      await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      const audit = await request(app)
        .get('/api/v1/audit')
        .set('Authorization', `Bearer ${token}`);

      expect(audit.status).toBe(200);
      const entry = audit.body.data.find((e: any) => e.result === 'granted');
      expect(entry).toBeDefined();
      expect(entry.context_requested).toBe('legal');
    });

    it('should log a denied entry after failed retrieval', async () => {
      const { token, userId } = await createTestUser();
      const legal = await getContextByName(token, 'legal');
      await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });
      const { apiKey } = await createTestApp(token);
      // no permission

      await request(app)
        .get(`/api/v1/users/${userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      const audit = await request(app)
        .get('/api/v1/audit')
        .set('Authorization', `Bearer ${token}`);

      const entry = audit.body.data.find((e: any) => e.result === 'denied');
      expect(entry).toBeDefined();
      expect(entry.context_requested).toBe('legal');
    });

    it('should not let user A see user Bs audit logs', async () => {
      const userA = await createTestUser('alice@example.com', 'password123');
      const userB = await createTestUser('bob@example.com', 'password123');

      const legal = await getContextByName(userA.token, 'legal');
      await createTestIdentity(userA.token, legal.id, { firstName: 'Alice', lastName: 'A' });
      const { apiKey, applicationId } = await createTestApp(userA.token);
      await grantPermission(userA.token, applicationId, legal.id);

      // trigger a retrieval that creates an audit entry for userA
      await request(app)
        .get(`/api/v1/users/${userA.userId}/identity?context=legal`)
        .set('X-API-Key', apiKey);

      // userB should see nothing
      const audit = await request(app)
        .get('/api/v1/audit')
        .set('Authorization', `Bearer ${userB.token}`);

      expect(audit.body.data.length).toBe(0);
    });
  });
});
