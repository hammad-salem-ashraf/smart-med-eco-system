// notifications.ts (clean implementation)
import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { verifyJwt, requireRole } from '../middleware/auth';
import { ROLES } from '../utils/roles';

const router = Router();

// Get notifications for a user
router.get(
  '/users/:userId',
  verifyJwt,
  requireRole(ROLES.NURSE, ROLES.DOCTOR, ROLES.SUPER_ADMIN),
  async (req: Request, res: Response) => {
    const { userId } = req.params;
    try {
      const notifications = await prisma.notification.findMany({
        where: { userId: Number(userId) },
        orderBy: { createdAt: 'desc' },
      });
      res.json(notifications);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'Failed to fetch notifications' });
    }
  }
);

// Mock send endpoint
router.post(
  '/send',
  verifyJwt,
  requireRole(ROLES.NURSE, ROLES.DOCTOR, ROLES.SUPER_ADMIN),
  async (req: Request, res: Response) => {
    const { type, to, subject, message } = req.body;
    if (!type || !to) {
      return res.status(400).json({ error: 'type and to are required' });
    }
    console.log(`Mock ${type} sent to ${to}: ${subject || ''} ${message || ''}`);
    res.json({ status: 'sent (mock)' });
  }
);

export default router;
