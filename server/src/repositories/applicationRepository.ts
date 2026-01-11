import { Pool } from 'pg';

export class ApplicationRepository {
  constructor(private pool: Pool) {}

  async create(data: {
    ownerId: string;
    name: string;
    description: string;
    apiKeyPrefix: string;
    apiKeyHash: string;
  }) {
    const { rows } = await this.pool.query(
      `INSERT INTO applications (owner_id, name, description, api_key_prefix, api_key_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, owner_id, name, description, created_at`,
      [data.ownerId, data.name, data.description, data.apiKeyPrefix, data.apiKeyHash]
    );
    return rows[0];
  }

  async findByApiKeyPrefix(prefix: string) {
    const { rows } = await this.pool.query(
      `SELECT * FROM applications WHERE api_key_prefix = $1`,
      [prefix]
    );
    return rows;
  }

  async findByOwner(ownerId: string) {
    const { rows } = await this.pool.query(
      `SELECT id, name, description, created_at
       FROM applications
       WHERE owner_id = $1
       ORDER BY created_at DESC`,
      [ownerId]
    );
    return rows;
  }

  async findById(id: string) {
    const { rows } = await this.pool.query(
      `SELECT * FROM applications WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }
}
