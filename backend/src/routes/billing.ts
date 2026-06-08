import { Router, Request, Response } from 'express';
import { verifyJwt, requireRole } from "../middleware/auth";
import { ROLES } from "../utils/roles";

const router = Router();

// Create an invoice for a patient
router.post('/invoices', verifyJwt, requireRole(ROLES.ACCOUNTANT, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { patientId, amount } = req.body;
  if (!patientId || amount == null) {
    return res.status(400).json({ error: 'patientId and amount are required' });
  }
  try {
    const invoice = await prisma.invoice.create({
      data: { patientId, amount, status: 'pending' },
    });
    res.status(201).json(invoice);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create invoice' });
  }
});

// Get an invoice by ID
router.get('/invoices/:id', verifyJwt, requireRole(ROLES.ACCOUNTANT, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const invoice = await prisma.invoice.findUnique({ where: { id } });
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

// Mock payment processing
router.post('/payments/:invoiceId', verifyJwt, requireRole(ROLES.ACCOUNTANT, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { invoiceId } = req.params;
  try {
    const updated = await prisma.invoice.update({
      where: { id: invoiceId },
      data: { status: 'paid' },
    });
    // In real system, integrate with payment gateway here
    console.log(`Mock payment completed for invoice ${invoiceId}`);
    res.json(updated);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Payment failed' });
  }
});

// Mock insurance claim
router.post('/claims/:invoiceId', verifyJwt, requireRole(ROLES.ACCOUNTANT, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { invoiceId } = req.params;
  // Placeholder logic – just log and return invoice unchanged
  console.log(`Mock insurance claim submitted for invoice ${invoiceId}`);
  res.json({ message: 'Claim submitted (mock)' });
});

export default router;
