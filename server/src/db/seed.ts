import { pool } from './pool';

const contexts = [
  {
    name: 'legal',
    description: 'Legal/official identity',
    schema_definition: {
      required: ['firstName', 'lastName'],
      optional: ['middleName', 'dateOfBirth', 'nationality'],
    }
  },
  {
    name: 'professional',
    description: 'Work/career identity',
    schema_definition: {
      required: ['displayName', 'title'],
      optional: ['organization', 'email', 'bio'],
    }
  },
  {
    name: 'social',
    description: 'Casual/social identity',
    schema_definition: {
      required: ['nickname'],
      optional: ['preferredName', 'bio', 'pronouns'],
    }
  },
  {
    name: 'medical',
    description: 'Medical/health identity',
    schema_definition: {
      required: ['fullName', 'dateOfBirth'],
      optional: ['bloodType', 'allergies', 'emergencyContact'],
    }
  },
  {
    name: 'gaming',
    description: 'Gaming/online identity',
    schema_definition: {
      required: ['gamertag'],
      optional: ['platform', 'rank', 'clan'],
    }
  }
];

async function seed() {
  console.log('Seeding database...');

  for (const ctx of contexts) {
    await pool.query(
      `INSERT INTO contexts (name, description, schema_definition)
       VALUES ($1, $2, $3)
       ON CONFLICT (name) DO NOTHING`,
      [ctx.name, ctx.description, JSON.stringify(ctx.schema_definition)]
    );
    console.log(`  Seeded context: ${ctx.name}`);
  }

  console.log('Seeding complete.');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
