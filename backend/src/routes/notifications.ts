import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';

const router = Router();

// In‑app notification list for a user
router.get('/users/:userId', async (req: Request, res: Response) => {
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
});

// Mock email/SMS send (just logs)
router.post('/send', async (req: Request, res: Response) => {
  const { type, to, subject, message } = req.body;
  if (!type || !to) {
    return res.status(400).json({ error: 'type and to are required' });
  }
  console.log(`Mock ${type} sent to ${to}: ${subject || ''} ${message || ''}`);
  res.json({ status: 'sent (mock)' });
});

export default router;
