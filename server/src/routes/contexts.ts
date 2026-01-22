import { Router } from "express";
import { ContextRepository } from "../repositories/contextRepository";
import { authenticateToken } from "../middleware/authMiddleware";

export function contextRoutes(contextRepo: ContextRepository) {
  const router = Router();

  router.get("/", authenticateToken, async (req, res, next) => {
    try {
      const contexts = await contextRepo.findAll();
      res.json({ data: contexts, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
