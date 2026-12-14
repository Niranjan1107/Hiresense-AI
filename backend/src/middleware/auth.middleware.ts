import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { memoryDb, isPgConnected, dbQuery } from '../utils/db.ts';

const SESSION_SECRET = process.env.JWT_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
export const AUTH_COOKIE_NAME = 'hs_session';

export interface AuthUserPayload {
  id: string;
  email: string;
  role: 'user' | 'admin' | 'recruiter';
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUserPayload;
}

export function signAuthToken(payload: AuthUserPayload): string {
  return jwt.sign(payload, SESSION_SECRET, { expiresIn: '7d' });
}

export function verifyAuthToken(token: string): AuthUserPayload | null {
  try {
    return jwt.verify(token, SESSION_SECRET) as AuthUserPayload;
  } catch {
    return null;
  }
}

export function setAuthCookie(res: Response, token: string): void {
  const isProd = process.env.NODE_ENV === 'production';
  const isHttps = isProd || Boolean(res.req?.secure) || res.req?.headers['x-forwarded-proto'] === 'https';
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearAuthCookie(res: Response): void {
  const isProd = process.env.NODE_ENV === 'production';
  const isHttps = isProd || Boolean(res.req?.secure) || res.req?.headers['x-forwarded-proto'] === 'https';
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    partitioned: isHttps,
    path: '/',
  });
}

function isSameOriginOrCustomHeader(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!origin || !host) return false;
  try {
    const parsedOrigin = new URL(origin);
    return parsedOrigin.host === host;
  } catch {
    return false;
  }
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;
  let token: string | undefined;
  let usedCookie = false;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (req.cookies && req.cookies[AUTH_COOKIE_NAME]) {
    token = req.cookies[AUTH_COOKIE_NAME];
    usedCookie = true;
  }

  if (!token) {
    res.status(401).json({ success: false, message: 'Authentication required. Please sign in.' });
    return;
  }

  const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  if (usedCookie && mutatingMethods.includes(req.method) && !isSameOriginOrCustomHeader(req)) {
    res.status(403).json({ success: false, message: 'Request origin check failed.' });
    return;
  }

  const decoded = verifyAuthToken(token);
  if (!decoded) {
    res.status(401).json({ success: false, message: 'Invalid or expired session. Please sign in again.' });
    return;
  }

  if (isPgConnected()) {
    try {
      const result = await dbQuery<{ id: string; email: string; role: 'user' | 'admin' | 'recruiter' }>(
        'SELECT id, email, role FROM users WHERE id = $1',
        [decoded.id]
      );
      if (result.rows[0]) {
        req.user = result.rows[0];
        next();
        return;
      }
    } catch {
      // Fall through to memory store
    }
  }

  const memUser = memoryDb.users.get(decoded.id);
  if (!memUser) {
    res.status(401).json({ success: false, message: 'User session no longer active.' });
    return;
  }

  req.user = { id: memUser.id, email: memUser.email, role: memUser.role };
  next();
}

export function requireRole(...roles: Array<'user' | 'admin' | 'recruiter'>) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      res.status(403).json({ success: false, message: 'Insufficient permissions for this resource.' });
      return;
    }
    next();
  };
}
