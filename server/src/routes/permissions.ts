import { Router } from "express";
import { PermissionRepository } from "../repositories/permissionRepository";
import { ApplicationRepository } from "../repositories/applicationRepository";
import { ContextRepository } from "../repositories/contextRepository";
import { authenticateToken } from "../middleware/authMiddleware";
import { validate } from "../middleware/validate";
import { grantPermissionSchema } from "../schemas/permissions";

export function permissionRoutes(
  permissionRepo: PermissionRepository,
  applicationRepo: ApplicationRepository,
  contextRepo: ContextRepository,
) {
  const router = Router();

  router.post(
    "/",
    authenticateToken,
    validate(grantPermissionSchema),
    async (req, res, next) => {
      try {
        const { applicationId, contextId } = req.body;

        const app = await applicationRepo.findById(applicationId);
        if (!app) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Application not found" },
          });
          return;
        }

        const context = await contextRepo.findById(contextId);
        if (!context) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Context not found" },
          });
          return;
        }

        const permission = await permissionRepo.grant(
          req.userId!,
          applicationId,
          contextId,
        );
        if (!permission) {
          res.status(409).json({
            error: { code: "CONFLICT", message: "Permission already granted" },
          });
          return;
        }

        res
          .status(201)
          .json({ data: permission, timestamp: new Date().toISOString() });
      } catch (err) {
        next(err);
      }
    },
  );

  router.get("/", authenticateToken, async (req, res, next) => {
    try {
      const permissions = await permissionRepo.findByUser(req.userId!);
      res.json({ data: permissions, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  router.delete("/:id", authenticateToken, async (req, res, next) => {
    try {
      const revoked = await permissionRepo.revoke(
        req.params.id as string,
        req.userId!,
      );
      if (!revoked) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Permission not found" },
        });
        return;
      }
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  return router;
}
