import { Pool } from 'pg';

export class PermissionRepository {
  constructor(private pool: Pool) {}

  async checkPermission(userId: string, applicationId: string, contextName: string): Promise<boolean> {
    const { rows } = await this.pool.query(
      `SELECT p.id
       FROM permissions p
       JOIN contexts c ON p.context_id = c.id
       WHERE p.user_id = $1
         AND p.application_id = $2
         AND c.name = $3`,
      [userId, applicationId, contextName]
    );
    return rows.length > 0;
  }

  async getPermittedContexts(userId: string, applicationId: string): Promise<string[]> {
    const { rows } = await this.pool.query(
      `SELECT c.name
       FROM permissions p
       JOIN contexts c ON p.context_id = c.id
       WHERE p.user_id = $1 AND p.application_id = $2`,
      [userId, applicationId]
    );
    return rows.map(r => r.name);
  }

  async grant(userId: string, applicationId: string, contextId: string) {
    const { rows } = await this.pool.query(
      `INSERT INTO permissions (user_id, application_id, context_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, application_id, context_id) DO NOTHING
       RETURNING *`,
      [userId, applicationId, contextId]
    );
    return rows[0] || null;
  }

  async revoke(id: string, userId: string) {
    const { rowCount } = await this.pool.query(
      `DELETE FROM permissions WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );
    return (rowCount ?? 0) > 0;
  }

  async findByUser(userId: string) {
    const { rows } = await this.pool.query(
      `SELECT p.*, a.name AS app_name, c.name AS context_name
       FROM permissions p
       JOIN applications a ON p.application_id = a.id
       JOIN contexts c ON p.context_id = c.id
       WHERE p.user_id = $1
       ORDER BY a.name, c.name`,
      [userId]
    );
    return rows;
  }
}
