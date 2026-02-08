import { Router } from "express";
import { AuditRepository } from "../repositories/auditRepository";
import { authenticateToken } from "../middleware/authMiddleware";

export function auditRoutes(auditRepo: AuditRepository) {
  const router = Router();

  router.get("/", authenticateToken, async (req, res, next) => {
    try {
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
      const offset = parseInt(req.query.offset as string) || 0;

      const logs = await auditRepo.findByUser(req.userId!, limit, offset);
      res.json({ data: logs, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
