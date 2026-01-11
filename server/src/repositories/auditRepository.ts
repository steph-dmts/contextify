import { Pool } from 'pg';

export class AuditRepository {
  constructor(private pool: Pool) {}

  async log(data: {
    userId: string;
    applicationId: string | null;
    contextRequested: string;
    action: string;
    result: string;
    metadata?: object;
  }) {
    await this.pool.query(
      `INSERT INTO audit_logs (user_id, application_id, context_requested, action, result, metadata)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [data.userId, data.applicationId, data.contextRequested, data.action, data.result, JSON.stringify(data.metadata ?? {})]
    );
  }

  async findByUser(userId: string, limit = 50, offset = 0) {
    const { rows } = await this.pool.query(
      `SELECT al.*, a.name AS app_name
       FROM audit_logs al
       LEFT JOIN applications a ON al.application_id = a.id
       WHERE al.user_id = $1
       ORDER BY al.created_at DESC
       LIMIT $2 OFFSET $3`,
      [userId, limit, offset]
    );
    return rows;
  }
}
