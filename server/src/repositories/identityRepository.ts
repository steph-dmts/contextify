import { Pool } from 'pg';

export class IdentityRepository {
  constructor(private pool: Pool) {}

  async findByUser(userId: string) {
    const { rows } = await this.pool.query(
      `SELECT i.*, c.name AS context_name, c.schema_definition
       FROM identities i
       JOIN contexts c ON i.context_id = c.id
       WHERE i.user_id = $1
       ORDER BY c.name, i.locale`,
      [userId]
    );
    return rows;
  }

  async findByUserAndContext(userId: string, contextName: string, locale?: string) {
    const { rows } = await this.pool.query(
      `SELECT i.*, c.name AS context_name
       FROM identities i
       JOIN contexts c ON i.context_id = c.id
       WHERE i.user_id = $1
         AND c.name = $2
         AND ($3::varchar IS NULL OR i.locale = $3)
       ORDER BY i.locale`,
      [userId, contextName, locale ?? null]
    );
    return rows;
  }

  async findById(id: string, userId: string) {
    const { rows } = await this.pool.query(
      `SELECT i.*, c.name AS context_name
       FROM identities i
       JOIN contexts c ON i.context_id = c.id
       WHERE i.id = $1 AND i.user_id = $2`,
      [id, userId]
    );
    return rows[0] || null;
  }

  async create(data: {
    userId: string;
    contextId: string;
    attributes: object;
    locale: string;
    completenessScore: number;
  }) {
    const { rows } = await this.pool.query(
      `INSERT INTO identities (user_id, context_id, attributes, locale, completeness_score)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.userId, data.contextId, JSON.stringify(data.attributes), data.locale, data.completenessScore]
    );
    return rows[0];
  }

  async update(id: string, userId: string, data: {
    attributes: object;
    completenessScore: number;
  }) {
    const { rows } = await this.pool.query(
      `UPDATE identities
       SET attributes = $3, completeness_score = $4, updated_at = NOW()
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, userId, JSON.stringify(data.attributes), data.completenessScore]
    );
    return rows[0] || null;
  }

  async delete(id: string, userId: string) {
    const { rowCount } = await this.pool.query(
      `DELETE FROM identities WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return (rowCount ?? 0) > 0;
  }

  async findLocalesForUserContext(userId: string, contextName: string) {
    const { rows } = await this.pool.query(
      `SELECT i.locale
       FROM identities i
       JOIN contexts c ON i.context_id = c.id
       WHERE i.user_id = $1 AND c.name = $2`,
      [userId, contextName]
    );
    return rows.map(r => r.locale);
  }
}
