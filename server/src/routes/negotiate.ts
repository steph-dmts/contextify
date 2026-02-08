import { Router } from 'express';
import { IdentityRepository } from '../repositories/identityRepository';
import { PermissionRepository } from '../repositories/permissionRepository';
import { AuditRepository } from '../repositories/auditRepository';
import { validate } from '../middleware/validate';
import { negotiateSchema } from '../schemas/permissions';
import { negotiate } from '../services/negotiation';

export function negotiateRoutes(
  identityRepo: IdentityRepository,
  permissionRepo: PermissionRepository,
  auditRepo: AuditRepository,
  apiKeyMiddleware: any
) {
  const router = Router();

  router.post('/:userId/negotiate', apiKeyMiddleware, validate(negotiateSchema), async (req, res, next) => {
    try {
      const userId = req.params.userId as string;
      const { fields_needed, purpose } = req.body;

      const result = await negotiate(
        userId,
        req.applicationId! as string,
        fields_needed,
        purpose,
        identityRepo,
        permissionRepo
      );

      await auditRepo.log({
        userId,
        applicationId: req.applicationId! as string,
        contextRequested: 'negotiate',
        action: 'negotiation',
        result: result.missing.length === 0 ? 'fully_resolved' : 'partially_resolved',
        metadata: {
          purpose,
          fields_requested: fields_needed,
          fields_resolved: Object.keys(result.resolved),
          fields_missing: result.missing,
        },
      });

      res.json({ data: result, timestamp: new Date().toISOString() });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
