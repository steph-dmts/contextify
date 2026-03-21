import { Pool } from 'pg';
import { migrate } from '../src/db/migrate';
import { seed } from '../src/db/seed';

const DATABASE_URL_TEST = process.env.DATABASE_URL_TEST
  || 'postgresql://psql:@localhost:5432/contextify_test';

export async function setup() {
  const pool = new Pool({ connectionString: DATABASE_URL_TEST });
  await migrate(pool);
  await seed(pool);
  await pool.end();
}
