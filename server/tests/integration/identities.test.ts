import request from 'supertest';
import { app } from '../setup';
import { createTestUser, createTestIdentity, getContextByName } from '../helpers';

describe('Identities', () => {
  it('should create a legal identity and return it with a completeness score', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');

    const res = await request(app)
      .post('/api/v1/identities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        contextId: legal.id,
        attributes: { firstName: 'Alice', lastName: 'Smith', dateOfBirth: '1990-01-01' },
      });

    expect(res.status).toBe(201);
    expect(res.body.data.completeness_score).toBeGreaterThan(0);
    expect(res.body.data.attributes.firstName).toBe('Alice');
  });

  it('should list all identities for the authenticated user', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');
    await createTestIdentity(token, legal.id, { firstName: 'Alice', lastName: 'Smith' });

    const res = await request(app)
      .get('/api/v1/identities')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toBeInstanceOf(Array);
    expect(res.body.data.length).toBe(1);
  });

  it('should return a single identity by id', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');
    const identity = await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
    });

    const res = await request(app)
      .get(`/api/v1/identities/${identity.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(identity.id);
  });

  it('should update an identity and recalculate completeness', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');
    const identity = await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
    });
    const originalScore = identity.completeness_score;

    const res = await request(app)
      .put(`/api/v1/identities/${identity.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        attributes: {
          firstName: 'Alice',
          lastName: 'Smith',
          middleName: 'Marie',
          dateOfBirth: '1990-01-01',
          nationality: 'British',
        },
      });

    expect(res.status).toBe(200);
    expect(res.body.data.completeness_score).toBeGreaterThan(originalScore);
  });

  it('should delete an identity', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');
    const identity = await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
    });

    const res = await request(app)
      .delete(`/api/v1/identities/${identity.id}`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(204);

    // confirm its gone
    const check = await request(app)
      .get(`/api/v1/identities/${identity.id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(check.status).toBe(404);
  });

  it('should give ~80% completeness for required-only fields and 100% for all fields', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');

    const requiredOnly = await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
    });

    // delete so we can create another in same context+locale
    await request(app)
      .delete(`/api/v1/identities/${requiredOnly.id}`)
      .set('Authorization', `Bearer ${token}`);

    const allFields = await createTestIdentity(token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
      middleName: 'Marie',
      dateOfBirth: '1990-01-01',
      nationality: 'British',
    });

    expect(requiredOnly.completeness_score).toBe(80);
    expect(allFields.completeness_score).toBe(100);
  });

  it('should return 400 when creating a legal identity without a required field', async () => {
    const { token } = await createTestUser();
    const legal = await getContextByName(token, 'legal');

    const res = await request(app)
      .post('/api/v1/identities')
      .set('Authorization', `Bearer ${token}`)
      .send({ contextId: legal.id, attributes: { firstName: 'Alice' } });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('should return 404 when creating an identity for a non-existent context', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .post('/api/v1/identities')
      .set('Authorization', `Bearer ${token}`)
      .send({
        contextId: '00000000-0000-0000-0000-000000000000',
        attributes: { firstName: 'Alice' },
      });

    expect(res.status).toBe(404);
  });

  it('should return 404 when trying to access another users identity', async () => {
    const userA = await createTestUser('alice@example.com', 'password123');
    const userB = await createTestUser('bob@example.com', 'password123');
    const legal = await getContextByName(userA.token, 'legal');
    const identity = await createTestIdentity(userA.token, legal.id, {
      firstName: 'Alice',
      lastName: 'Smith',
    });

    const res = await request(app)
      .get(`/api/v1/identities/${identity.id}`)
      .set('Authorization', `Bearer ${userB.token}`);

    expect(res.status).toBe(404);
  });
});
