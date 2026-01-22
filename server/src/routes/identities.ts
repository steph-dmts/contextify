import { Router } from "express";
import { IdentityRepository } from "../repositories/identityRepository";
import { ContextRepository } from "../repositories/contextRepository";
import { authenticateToken } from "../middleware/authMiddleware";
import { validate } from "../middleware/validate";
import {
  createIdentitySchema,
  updateIdentitySchema,
} from "../schemas/identity";
import { validateAttributes } from "../utils/schemaValidator";
import { calculateCompleteness } from "../services/completeness";

export function identityRoutes(
  identityRepo: IdentityRepository,
  contextRepo: ContextRepository,
) {
  const router = Router();

  router.get("/", authenticateToken, async (req, res, next) => {
    try {
      const { context, locale } = req.query;

      let identities;
      if (context) {
        identities = await identityRepo.findByUserAndContext(
          req.userId!,
          context as string,
          locale as string | undefined,
        );
      } else {
        identities = await identityRepo.findByUser(req.userId!);
      }

      res.json({ data: identities, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  router.get("/:id", authenticateToken, async (req, res, next) => {
    try {
      const identity = await identityRepo.findById(
        req.params.id as string,
        req.userId!,
      );
      if (!identity) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Identity not found" },
        });
        return;
      }
      res.json({ data: identity, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  router.post(
    "/",
    authenticateToken,
    validate(createIdentitySchema),
    async (req, res, next) => {
      try {
        const { contextId, attributes, locale } = req.body;

        const context = await contextRepo.findById(contextId);
        if (!context) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Context not found" },
          });
          return;
        }

        const validation = validateAttributes(
          attributes,
          context.schema_definition,
        );
        if (!validation.valid) {
          res.status(400).json({
            error: {
              code: "VALIDATION_ERROR",
              message: "Invalid attributes for this context",
              details: validation.errors,
            },
          });
          return;
        }

        const completenessScore = calculateCompleteness(
          attributes,
          context.schema_definition,
        );

        const identity = await identityRepo.create({
          userId: req.userId!,
          contextId,
          attributes,
          locale,
          completenessScore,
        });

        res
          .status(201)
          .json({ data: identity, timestamp: new Date().toISOString() });
      } catch (err: any) {
        if (err.code === "23505") {
          res.status(409).json({
            error: {
              code: "CONFLICT",
              message: "Identity already exists for this context and locale",
            },
          });
          return;
        }
        next(err);
      }
    },
  );

  router.put(
    "/:id",
    authenticateToken,
    validate(updateIdentitySchema),
    async (req, res, next) => {
      try {
        const { attributes } = req.body;

        const existing = await identityRepo.findById(
          req.params.id as string,
          req.userId!,
        );
        if (!existing) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Identity not found" },
          });
          return;
        }

        const context = await contextRepo.findById(existing.context_id);
        if (!context) {
          res.status(404).json({
            error: { code: "NOT_FOUND", message: "Context not found" },
          });
          return;
        }

        const validation = validateAttributes(
          attributes,
          context.schema_definition,
        );
        if (!validation.valid) {
          res.status(400).json({
            error: {
              code: "VALIDATION_ERROR",
              message: "Invalid attributes for this context",
              details: validation.errors,
            },
          });
          return;
        }

        const completenessScore = calculateCompleteness(
          attributes,
          context.schema_definition,
        );

        const identity = await identityRepo.update(
          req.params.id as string,
          req.userId!,
          {
            attributes,
            completenessScore,
          },
        );

        res.json({ data: identity, timestamp: new Date().toISOString() });
      } catch (err) {
        next(err);
      }
    },
  );

  router.delete("/:id", authenticateToken, async (req, res, next) => {
    try {
      const deleted = await identityRepo.delete(
        req.params.id as string,
        req.userId!,
      );
      if (!deleted) {
        res.status(404).json({
          error: { code: "NOT_FOUND", message: "Identity not found" },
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
