import { Router } from 'express';
import { IdentityRepository } from '../repositories/identityRepository';
import { PermissionRepository } from '../repositories/permissionRepository';
import { AuditRepository } from '../repositories/auditRepository';
import { findBestLocale } from '../services/locale';

export function retrievalRoutes(
  identityRepo: IdentityRepository,
  permissionRepo: PermissionRepository,
  auditRepo: AuditRepository,
  apiKeyMiddleware: any
) {
  const router = Router();

  router.get('/:userId/identity', apiKeyMiddleware, async (req, res, next) => {
    try {
      const { userId } = req.params;
      const contextName = req.query.context as string;

      if (!contextName) {
        res.status(400).json({
          error: { code: 'BAD_REQUEST', message: 'Query parameter "context" is required' },
        });
        return;
      }

      const hasPermission = await permissionRepo.checkPermission(
        userId,
        req.applicationId!,
        contextName
      );

      if (!hasPermission) {
        await auditRepo.log({
          userId,
          applicationId: req.applicationId!,
          contextRequested: contextName,
          action: 'retrieval',
          result: 'denied',
          metadata: { reason: 'no_permission' },
        });

        res.status(403).json({
          error: { code: 'FORBIDDEN', message: 'You do not have permission to access this context' },
        });
        return;
      }

      const acceptLanguage = req.headers['accept-language'] as string | undefined;
      const availableLocales = await identityRepo.findLocalesForUserContext(userId, contextName);

      if (availableLocales.length === 0) {
        await auditRepo.log({
          userId,
          applicationId: req.applicationId!,
          contextRequested: contextName,
          action: 'retrieval',
          result: 'not_found',
        });

        res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'No identity found for this context' },
        });
        return;
      }

      const bestLocale = findBestLocale(acceptLanguage, availableLocales);
      const identities = await identityRepo.findByUserAndContext(userId, contextName, bestLocale);
      const identity = identities[0];

      if (!identity) {
        res.status(404).json({
          error: { code: 'NOT_FOUND', message: 'No identity found for this context and locale' },
        });
        return;
      }

      await auditRepo.log({
        userId,
        applicationId: req.applicationId!,
        contextRequested: contextName,
        action: 'retrieval',
        result: 'granted',
        metadata: { locale: bestLocale },
      });

      res.json({
        data: {
          context: contextName,
          locale: identity.locale,
          attributes: identity.attributes,
          completeness_score: identity.completeness_score,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
