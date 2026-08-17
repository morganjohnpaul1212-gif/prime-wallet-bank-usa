import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-key';
const JWT_ADMIN_SECRET = process.env.ADMIN_JWT_SECRET || 'dev-admin-secret-key';
const JWT_EXPIRY = process.env.JWT_EXPIRY || '24h';
const ADMIN_JWT_EXPIRY = process.env.ADMIN_JWT_EXPIRY || '15m';

export const generateToken = (userId: string, isAdmin: boolean = false): string => {
  const secret = isAdmin ? JWT_ADMIN_SECRET : JWT_SECRET;
  const expiry = isAdmin ? ADMIN_JWT_EXPIRY : JWT_EXPIRY;
  
  return jwt.sign(
    { userId, isAdmin },
    secret,
    { expiresIn: expiry }
  );
};

export const verifyToken = (token: string, isAdmin: boolean = false): any => {
  const secret = isAdmin ? JWT_ADMIN_SECRET : JWT_SECRET;
  try {
    return jwt.verify(token, secret);
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

export const decodeToken = (token: string): any => {
  return jwt.decode(token);
};
