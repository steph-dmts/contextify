import { Router } from "express";
import { ApplicationRepository } from "../repositories/applicationRepository";
import { authenticateToken } from "../middleware/authMiddleware";
import { validate } from "../middleware/validate";
import { applicationSchema } from "../schemas/permissions";
import { generateApiKey } from "../utils/apiKey";
import { hashPassword } from "../utils/password";

export function applicationRoutes(applicationRepo: ApplicationRepository) {
  const router = Router();

  router.post(
    "/",
    authenticateToken,
    validate(applicationSchema),
    async (req, res, next) => {
      try {
        const { name, description } = req.body;

        const plainKey = generateApiKey();
        const apiKeyPrefix = plainKey.substring(0, 8);
        const apiKeyHash = await hashPassword(plainKey);

        const app = await applicationRepo.create({
          ownerId: req.userId!,
          name,
          description,
          apiKeyPrefix,
          apiKeyHash,
        });

        res.status(201).json({
          data: { ...app, apiKey: plainKey },
          message: "Save this API key : it will not be shown again.",
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        next(err);
      }
    },
  );

  router.get("/", authenticateToken, async (req, res, next) => {
    try {
      const apps = await applicationRepo.findByOwner(req.userId!);
      res.json({ data: apps, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
