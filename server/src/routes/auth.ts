import { Router } from 'express';
import { UserRepository } from '../repositories/userRepository';
import { validate } from '../middleware/validate';
import { registerSchema, loginSchema } from '../schemas/auth';
import { hashPassword, comparePassword } from '../utils/password';
import { signToken } from '../utils/jwt';

export function authRoutes(userRepo: UserRepository) {
  const router = Router();

  router.post('/register', validate(registerSchema), async (req, res, next) => {
    try {
      const { email, password, name } = req.body;

      const existing = await userRepo.findByEmail(email);
      if (existing) {
        res.status(409).json({
          error: { code: 'CONFLICT', message: 'Email already registered' },
        });
        return;
      }

      const passwordHash = await hashPassword(password);
      const user = await userRepo.create({ email, passwordHash, name });
      const token = signToken({ userId: user.id });

      res.status(201).json({
        data: { user, token },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  router.post('/login', validate(loginSchema), async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const user = await userRepo.findByEmail(email);
      if (!user) {
        res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' },
        });
        return;
      }

      const valid = await comparePassword(password, user.password_hash);
      if (!valid) {
        res.status(401).json({
          error: { code: 'UNAUTHORIZED', message: 'Invalid email or password' },
        });
        return;
      }

      const token = signToken({ userId: user.id });

      res.json({
        data: {
          user: { id: user.id, email: user.email, name: user.name, created_at: user.created_at },
          token,
        },
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
