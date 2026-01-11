import { Pool } from 'pg';

export class ContextRepository {
  constructor(private pool: Pool) {}

  async findAll() {
    const { rows } = await this.pool.query(
      `SELECT * FROM contexts ORDER BY name`
    );
    return rows;
  }

  async findByName(name: string) {
    const { rows } = await this.pool.query(
      `SELECT * FROM contexts WHERE name = $1`,
      [name]
    );
    return rows[0] || null;
  }

  async findById(id: string) {
    const { rows } = await this.pool.query(
      `SELECT * FROM contexts WHERE id = $1`,
      [id]
    );
    return rows[0] || null;
  }
}
