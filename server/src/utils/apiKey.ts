import crypto from 'crypto';

export const generateApiKey = (): string => {
  return `ctx_${crypto.randomBytes(32).toString('hex')}`;
};
