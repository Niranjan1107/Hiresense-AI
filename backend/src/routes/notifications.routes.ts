import { Router } from 'express';
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.middleware.ts';
import { memoryDb, seedUserDefaults } from '../utils/db.ts';

const router = Router();

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  seedUserDefaults(userId);
  res.json({ success: true, data: memoryDb.notifications.get(userId) || [] });
});

router.put('/read-all', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const list = (memoryDb.notifications.get(userId) || []).map((n) => ({ ...n, is_read: true }));
  memoryDb.notifications.set(userId, list);
  res.json({ success: true, data: list });
});

router.put('/:id/read', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const id = String(req.params.id);
  const list = (memoryDb.notifications.get(userId) || []).map((n) =>
    n.id === id ? { ...n, is_read: true } : n
  );
  memoryDb.notifications.set(userId, list);
  res.json({ success: true, data: list });
});

export default router;
