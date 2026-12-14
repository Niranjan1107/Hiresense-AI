import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { getApps, getApp, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { memoryDb, isPgConnected, dbQuery, seedUserDefaults, addNotification, type DbUser } from '../utils/db.ts';
import {
  signAuthToken,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.ts';

const router = Router();

function getFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    const projectId = typeof raw?.projectId === 'string' ? raw.projectId.trim() : '';
    if (!projectId || projectId.startsWith('remixed-')) return null;
    return projectId;
  } catch {
    return null;
  }
}

function getFirebaseAdminAuth() {
  const projectId = getFirebaseProjectId();
  if (!projectId) return null;
  const app = getApps().length ? getApp() : initializeApp({ projectId });
  return getAuth(app);
}

function sanitizeUser(u: DbUser) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar: u.avatar,
    role: u.role,
    is_verified: u.is_verified,
    xp: u.xp,
    level: u.level,
    daily_streak: u.daily_streak,
    target_role: u.target_role,
    experience_years: u.experience_years,
    college: u.college,
    degree: u.degree,
    bio: u.bio,
    created_at: u.created_at,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!name || name.length < 2) {
      res.status(400).json({ success: false, message: 'Name must be at least 2 characters.' });
      return;
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      return;
    }

    const existingMem = Array.from(memoryDb.users.values()).find((u) => u.email.toLowerCase() === email);
    if (existingMem) {
      res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    if (isPgConnected()) {
      const existingPg = await dbQuery<{ id: string }>('SELECT id FROM users WHERE LOWER(email) = $1', [email]);
      if (existingPg.rows.length > 0) {
        res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        return;
      }
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const id = uuidv4();
    const newUser: DbUser = {
      id,
      name,
      email,
      password_hash: passwordHash,
      role: 'user',
      is_verified: true,
      xp: 100,
      level: 1,
      daily_streak: 1,
      target_role: 'Full-Stack Developer',
      experience_years: 0,
      created_at: new Date().toISOString(),
    };

    if (isPgConnected()) {
      await dbQuery(
        `INSERT INTO users (id, name, email, password_hash, role, is_verified, xp, level, daily_streak)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [id, name, email, passwordHash, 'user', true, 100, 1, 1]
      );
      await dbQuery(
        `INSERT INTO profiles (user_id, target_role, experience_years, completion_percentage)
         VALUES ($1, $2, $3, $4)`,
        [id, 'Full-Stack Developer', 0, 35]
      ).catch(() => {});
    }

    memoryDb.users.set(id, newUser);
    seedUserDefaults(id);

    const token = signAuthToken({ id: newUser.id, email: newUser.email, role: newUser.role });
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      data: {
        user: sanitizeUser(newUser),
        access_token: token,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    let user: DbUser | undefined = Array.from(memoryDb.users.values()).find(
      (u) => u.email.toLowerCase() === email
    );

    if (!user && isPgConnected()) {
      const pgRes = await dbQuery<DbUser>('SELECT * FROM users WHERE LOWER(email) = $1', [email]);
      if (pgRes.rows[0]) {
        user = pgRes.rows[0];
        memoryDb.users.set(user.id, user);
      }
    }

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      res.status(401).json({ success: false, message: 'Invalid email or password.' });
      return;
    }

    seedUserDefaults(user.id);
    const token = signAuthToken({ id: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        access_token: token,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/google', async (req, res, next) => {
  try {
    const idToken = typeof req.body?.id_token === 'string' ? req.body.id_token.trim() : '';
    if (!idToken) {
      res.status(400).json({ success: false, message: 'Google ID token is required.' });
      return;
    }

    const firebaseAuth = getFirebaseAdminAuth();
    if (!firebaseAuth) {
      res.status(503).json({ success: false, message: 'Google authentication is not configured on the server.' });
      return;
    }

    let decoded;
    try {
      decoded = await firebaseAuth.verifyIdToken(idToken);
    } catch {
      res.status(401).json({ success: false, message: 'Invalid or expired Google sign-in token. Please try again.' });
      return;
    }

    const email = typeof decoded.email === 'string' ? decoded.email.trim().toLowerCase() : '';
    if (!email || decoded.email_verified !== true) {
      res.status(403).json({ success: false, message: 'A verified Google email address is required to sign in.' });
      return;
    }

    const displayName =
      typeof decoded.name === 'string' && decoded.name.trim().length >= 2
        ? decoded.name.trim().slice(0, 120)
        : email.split('@')[0] || 'Candidate';

    const rawPicture = typeof decoded.picture === 'string' ? decoded.picture.trim() : '';
    const safeAvatar = rawPicture.startsWith('https://') && rawPicture.length <= 500 ? rawPicture : undefined;

    let user: DbUser | undefined = Array.from(memoryDb.users.values()).find(
      (u) => u.email.toLowerCase() === email
    );

    if (!user && isPgConnected()) {
      const pgRes = await dbQuery<DbUser>('SELECT * FROM users WHERE LOWER(email) = $1', [email]);
      if (pgRes.rows[0]) {
        user = pgRes.rows[0];
        memoryDb.users.set(user.id, user);
      }
    }

    if (!user) {
      const id = uuidv4();
      const randomPasswordHash = await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10);
      user = {
        id,
        name: displayName,
        email,
        password_hash: randomPasswordHash,
        avatar: safeAvatar,
        role: 'user',
        is_verified: true,
        xp: 100,
        level: 1,
        daily_streak: 1,
        target_role: 'Full-Stack Developer',
        experience_years: 0,
        created_at: new Date().toISOString(),
      };

      if (isPgConnected()) {
        await dbQuery(
          `INSERT INTO users (id, name, email, password_hash, avatar, role, is_verified, xp, level, daily_streak)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [id, user.name, email, randomPasswordHash, safeAvatar || null, 'user', true, 100, 1, 1]
        );
        await dbQuery(
          `INSERT INTO profiles (user_id, target_role, experience_years, completion_percentage)
           VALUES ($1, $2, $3, $4)`,
          [id, 'Full-Stack Developer', 0, 35]
        ).catch(() => {});
      }

      memoryDb.users.set(id, user);
      seedUserDefaults(id);
      addNotification(
        id,
        'Welcome via Google Sign-In',
        'Your HireSense AI workspace is active. Upload a resume PDF to generate your ATS report.',
        'success'
      );
    } else {
      const updatedUser: DbUser = {
        ...user,
        is_verified: true,
        avatar: safeAvatar || user.avatar,
        name: user.name || displayName,
      };
      memoryDb.users.set(user.id, updatedUser);
      user = updatedUser;

      if (isPgConnected() && safeAvatar) {
        await dbQuery('UPDATE users SET avatar = COALESCE(avatar, $1), is_verified = true WHERE id = $2', [
          safeAvatar,
          user.id,
        ]).catch(() => {});
      }
      seedUserDefaults(user.id);
    }

    const token = signAuthToken({ id: user.id, email: user.email, role: user.role });
    setAuthCookie(res, token);

    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        access_token: token,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.json({ success: true, message: 'Signed out cleanly.' });
});

router.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    let user = memoryDb.users.get(userId);

    if (!user && isPgConnected()) {
      const pgRes = await dbQuery<DbUser>('SELECT * FROM users WHERE id = $1', [userId]);
      if (pgRes.rows[0]) {
        user = pgRes.rows[0];
        memoryDb.users.set(user.id, user);
      }
    }

    if (!user) {
      res.status(404).json({ success: false, message: 'User profile not found.' });
      return;
    }

    seedUserDefaults(user.id);
    const token = signAuthToken({ id: user.id, email: user.email, role: user.role });
    res.json({
      success: true,
      data: {
        user: sanitizeUser(user),
        access_token: token,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const userId = req.user!.id;
    const user = memoryDb.users.get(userId);
    if (!user) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const name = req.body?.name ? String(req.body.name).trim() : user.name;
    const target_role = req.body?.target_role !== undefined ? String(req.body.target_role).trim() : user.target_role;
    const college = req.body?.college !== undefined ? String(req.body.college).trim() : user.college;
    const degree = req.body?.degree !== undefined ? String(req.body.degree).trim() : user.degree;
    const bio = req.body?.bio !== undefined ? String(req.body.bio).trim() : user.bio;
    const experience_years =
      req.body?.experience_years !== undefined ? Math.max(0, Math.min(40, Number(req.body.experience_years) || 0)) : user.experience_years;

    const updated: DbUser = {
      ...user,
      name: name.length >= 2 ? name : user.name,
      target_role,
      college,
      degree,
      bio,
      experience_years,
    };
    memoryDb.users.set(userId, updated);

    if (isPgConnected()) {
      await dbQuery('UPDATE users SET name = $1 WHERE id = $2', [updated.name, userId]).catch(() => {});
      await dbQuery(
        `UPDATE profiles SET target_role = $1, experience_years = $2, college = $3, degree = $4, bio = $5
         WHERE user_id = $6`,
        [target_role, experience_years, college, degree, bio, userId]
      ).catch(() => {});
    }

    res.json({ success: true, data: sanitizeUser(updated) });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!email) {
    res.status(400).json({ success: false, message: 'Email is required.' });
    return;
  }
  res.json({
    success: true,
    message: 'If an account matches this email, password reset instructions have been queued.',
  });
});

export default router;
