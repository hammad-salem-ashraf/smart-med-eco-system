import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { verifyJwt, requireRole } from '../middleware/auth';
import { ROLES } from '../utils/roles';

const router = Router();

// List all pharmacies
router.get('/', verifyJwt, requireRole(ROLES.PHARMACIST, ROLES.SUPER_ADMIN), async (_req: Request, res: Response) => {
  try {
    const pharmacies = await prisma.pharmacy.findMany({ include: { inventory: true } });
    res.json(pharmacies);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch pharmacies' });
  }
});

// Create a pharmacy
router.post('/', async (req: Request, res: Response) => {
  const { name, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const pharmacy = await prisma.pharmacy.create({ data: { name, address } });
    res.status(201).json(pharmacy);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create pharmacy' });
  }
});

// Add inventory item to a pharmacy
router.post('/:pharmacyId/inventory', async (req: Request, res: Response) => {
  const { pharmacyId } = req.params;
  const { medicine, quantity, unitPrice, expiryDate } = req.body;
  if (!medicine || quantity == null || unitPrice == null) {
    return res.status(400).json({ error: 'medicine, quantity and unitPrice required' });
  }
  try {
    const item = await prisma.inventoryItem.create({
      data: {
        pharmacyId,
        medicine,
        quantity,
        unitPrice,
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
      },
    });
    res.status(201).json(item);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to add inventory item' });
  }
});

export default router;
