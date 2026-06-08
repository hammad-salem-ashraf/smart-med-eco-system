import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { RoleName } from '../utils/roles';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';

// Verify JWT and attach user info to request
export const verifyJwt = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Missing or malformed token' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; role: string };
    // Attach minimal user info
    (req as any).user = { sub: payload.sub, role: payload.role };
    next();
  } catch (err) {
    console.error('JWT verification error:', err);
    return res.status(401).json({ error: 'Invalid token' });
  }
};

// Role enforcement helper
export const requireRole = (...allowed: RoleName[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = (req as any).user?.role as string;
    if (!role || !allowed.includes(role as any)) {
      return res.status(403).json({ error: 'Forbidden – insufficient role' });
    }
    next();
  };
};
