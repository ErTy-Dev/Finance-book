import jwt, { type Secret, type SignOptions } from 'jsonwebtoken';

export const generateToken = (userId: string): string => {
  const secret: Secret = process.env.JWT_SECRET as Secret;
  const envExpires = process.env.JWT_EXPIRES_IN;
  const expiresIn: string | number = envExpires
    ? (/^\d+$/.test(envExpires) ? Number(envExpires) : envExpires)
    : '7d';
  return jwt.sign({ userId }, secret, { expiresIn: expiresIn as unknown as SignOptions['expiresIn'] });
};

export const verifyToken = (token: string): { userId: string } => {
  const secret: Secret = process.env.JWT_SECRET as Secret;
  return jwt.verify(token, secret) as { userId: string };
};
