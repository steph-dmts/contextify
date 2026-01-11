import { Request, Response, NextFunction } from 'express';
import { ApplicationRepository } from '../repositories/applicationRepository';
import { comparePassword } from '../utils/password';

declare global {
  namespace Express {
    interface Request {
      applicationId?: string;
      applicationName?: string;
    }
  }
}

export function createApiKeyMiddleware(applicationRepo: ApplicationRepository) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const apiKey = req.headers['x-api-key'] as string | undefined;

    if (!apiKey) {
      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Please provide an API key via the X-API-Key header' },
      });
      return;
    }

    try {
      const prefix = apiKey.substring(0, 8);
      const candidates = await applicationRepo.findByApiKeyPrefix(prefix);

      if (candidates.length === 0) {
        res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Invalid API key' },
        });
        return;
      }

      for (const app of candidates) {
        const valid = await comparePassword(apiKey, app.api_key_hash);
        if (valid) {
          req.applicationId = app.id;
          req.applicationName = app.name;
          next();
          return;
        }
      }

      res.status(401).json({
        error: { code: 'UNAUTHORIZED', message: 'Invalid API key' },
      });
    } catch (err) {
      next(err);
    }
  };
}
