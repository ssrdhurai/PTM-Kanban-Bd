import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../db';

export const JWT_SECRET = process.env.JWT_SECRET || 'ptm-10t-ncc-secret-key-2026';

export interface AuthUser {
  id: string;
  username: string;
  displayName: string;
  fullName: string;
  role: 'ADMIN' | 'USER';
}

interface JwtPayload {
  sub: string;
  username: string;
  role: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

/**
 * Verifies the Bearer JWT and attaches the active user to `req.user`.
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.header('authorization') || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Authentication required. Please log in.' });
      return;
    }

    const token = authHeader.slice(7).trim();
    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      select: { id: true, username: true, displayName: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Account is inactive or no longer exists.' });
      return;
    }

    req.user = {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      fullName: user.displayName,
      role: user.role === 'ADMIN' ? 'ADMIN' : 'USER',
    };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired session token. Please log in again.' });
  }
}

/**
 * Enforces that the authenticated user has ADMIN role.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({
      error: 'Forbidden: Only 10T Battalion Admins can perform this action.',
    });
    return;
  }
  next();
}
