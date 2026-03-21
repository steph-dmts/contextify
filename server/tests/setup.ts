import { Pool } from 'pg';
import { createApp } from '../src/app';

const DATABASE_URL_TEST = process.env.DATABASE_URL_TEST
  || 'postgresql://psql:@localhost:5432/contextify_test';

export const testPool = new Pool({
  connectionString: DATABASE_URL_TEST,
});

export const app = createApp(testPool);

// delete order matters because of FK constraints
afterEach(async () => {
  await testPool.query('DELETE FROM audit_logs');
  await testPool.query('DELETE FROM permissions');
  await testPool.query('DELETE FROM identities');
  await testPool.query('DELETE FROM applications');
  await testPool.query('DELETE FROM users');
});

afterAll(async () => {
  await testPool.end();
});
