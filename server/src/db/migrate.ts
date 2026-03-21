import fs from 'fs';
import path from 'path';
import { Pool } from 'pg';
import { pool as defaultPool } from './pool';

export async function migrate(dbPool: Pool) {
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL UNIQUE,
      ran_at TIMESTAMP DEFAULT NOW()
    )
  `);

  const { rows: ran } = await dbPool.query('SELECT name FROM _migrations ORDER BY id');
  const alreadyRan = new Set(ran.map((r) => r.name));

  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    if (alreadyRan.has(file)) {
      console.log(`Skipping ${file} (already ran)`);
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    console.log(`Running ${file}...`);
    await dbPool.query(sql);
    await dbPool.query('INSERT INTO _migrations (name) VALUES ($1)', [file]);
    console.log(`  Done.`);
  }

  console.log('All migrations complete.');
}

if (require.main === module) {
  migrate(defaultPool)
    .then(() => defaultPool.end())
    .catch((err) => {
      console.error('Migration failed:', err);
      process.exit(1);
    });
}
