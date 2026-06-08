import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { prisma } from '../utils/prisma';
import { verifyJwt } from '../middleware/auth';
import QRCode from 'qrcode';

export const prescriptionsRouter = Router();

// Create a new prescription with a unique token
prescriptionsRouter.post('/', verifyJwt, async (req: Request, res: Response) => {
  const { patientId, medication, dosage, instructions } = req.body;
  const doctorId = (req as any).user.sub; // extracted from JWT by verifyJwt
  if (!patientId || !medication || !dosage) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const token = crypto.randomUUID();
    const prescription = await prisma.prescription.create({
      data: { patientId, doctorId, medication, dosage, instructions, token },
    });
    res.status(201).json(prescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create prescription' });
  }
});

// Get prescription details
prescriptionsRouter.get('/:id', verifyJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const prescription = await prisma.prescription.findUnique({ where: { id } });
    if (!prescription) return res.status(404).json({ error: 'Prescription not found' });
    res.json(prescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch prescription' });
  }
});

// Get QR code image for a prescription token (as Data URL)
prescriptionsRouter.get('/:id/qr', verifyJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const prescription = await prisma.prescription.findUnique({ where: { id } });
    if (!prescription) return res.status(404).json({ error: 'Prescription not found' });
    const qrData = `prescription:${prescription.token}`;
    const qrImage = await QRCode.toDataURL(qrData);
    res.json({ qr: qrImage });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate QR code' });
  }
});

// Sign a prescription (e‑signature)
prescriptionsRouter.patch('/:id/sign', verifyJwt, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { signature } = req.body; // base64 image string
  if (!signature) {
    return res.status(400).json({ error: 'Missing signature' });
  }
  try {
    const updated = await prisma.prescription.update({
      where: { id },
      data: { signature, signedAt: new Date() },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to sign prescription' });
  }
});

// Public share endpoint using token (no auth)
prescriptionsRouter.get('/share/:token', async (req: Request, res: Response) => {
  const { token } = req.params;
  try {
    const prescription = await prisma.prescription.findUnique({ where: { token } });
    if (!prescription) return res.status(404).json({ error: 'Prescription not found' });
    res.json(prescription);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch prescription' });
  }
});

export default prescriptionsRouter;
