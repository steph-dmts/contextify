import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { Pool } from "pg";
import { errorHandler } from "./middleware/errorHandler";
import { createApiKeyMiddleware } from "./middleware/apiKeyMiddleware";

import { UserRepository } from "./repositories/userRepository";
import { IdentityRepository } from "./repositories/identityRepository";
import { ContextRepository } from "./repositories/contextRepository";
import { ApplicationRepository } from "./repositories/applicationRepository";
import { PermissionRepository } from "./repositories/permissionRepository";
import { AuditRepository } from "./repositories/auditRepository";

import { authRoutes } from "./routes/auth";
import { identityRoutes } from "./routes/identities";
import { contextRoutes } from "./routes/contexts";
import { applicationRoutes } from "./routes/applications";
import { permissionRoutes } from "./routes/permissions";
import { retrievalRoutes } from "./routes/retrieval";
import { negotiateRoutes } from "./routes/negotiate";
import { auditRoutes } from "./routes/audit";

export function createApp(dbPool: Pool) {
  const app = express();

  app.use(helmet());
  app.use(express.json());
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  const userRepo = new UserRepository(dbPool);
  const identityRepo = new IdentityRepository(dbPool);
  const contextRepo = new ContextRepository(dbPool);
  const applicationRepo = new ApplicationRepository(dbPool);
  const permissionRepo = new PermissionRepository(dbPool);
  const auditRepo = new AuditRepository(dbPool);

  const apiKeyMiddleware = createApiKeyMiddleware(applicationRepo);

  app.get("/api/v1/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.use("/api/v1/auth", authRoutes(userRepo));
  app.use("/api/v1/identities", identityRoutes(identityRepo, contextRepo));
  app.use("/api/v1/contexts", contextRoutes(contextRepo));
  app.use("/api/v1/applications", applicationRoutes(applicationRepo));
  app.use(
    "/api/v1/permissions",
    permissionRoutes(permissionRepo, applicationRepo, contextRepo),
  );
  app.use(
    "/api/v1/users",
    retrievalRoutes(identityRepo, permissionRepo, auditRepo, apiKeyMiddleware),
  );
  app.use(
    "/api/v1/users",
    negotiateRoutes(identityRepo, permissionRepo, auditRepo, apiKeyMiddleware),
  );
  app.use("/api/v1/audit", auditRoutes(auditRepo));

  app.use(errorHandler);

  return app;
}
