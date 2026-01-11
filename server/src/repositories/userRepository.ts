import { Pool } from 'pg';

export class UserRepository {
  constructor(private pool: Pool) {}

  async create(data: { email: string; passwordHash: string; name: string }) {
    const { rows } = await this.pool.query(
      `INSERT INTO users (email, password_hash, name)
       VALUES ($1, $2, $3)
       RETURNING id, email, name, created_at, updated_at`,
      [data.email, data.passwordHash, data.name]
    );
    return rows[0];
  }

  async findByEmail(email: string) {
    const { rows } = await this.pool.query(
      `SELECT * FROM users WHERE email = $1`,
      [email]
    );
    return rows[0] || null;
  }

  async findById(id: string) {
    const { rows } = await this.pool.query(
      `SELECT id, email, name, created_at, updated_at FROM users WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }
}
