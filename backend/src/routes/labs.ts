import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { verifyJwt, requireRole } from '../middleware/auth';
import { ROLES } from '../utils/roles';
const router = Router();

// Create a lab test request
router.post('/tests', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { patientId, doctorId, type } = req.body;
  if (!patientId || !doctorId || !type) {
    return res.status(400).json({ error: 'patientId, doctorId and type are required' });
  }
  try {
    const labTest = await prisma.labTest.create({
      data: { patientId, doctorId, type, status: 'requested' },
    });
    res.status(201).json(labTest);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create lab test' });
  }
});

// Get a lab test by ID
router.get('/tests/:id', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.LAB_TECH, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => { {
  const { id } = req.params;
  try {
    const labTest = await prisma.labTest.findUnique({ where: { id } });
    if (!labTest) return res.status(404).json({ error: 'Lab test not found' });
    res.json(labTest);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch lab test' });
  }
});

// Attach a lab result to a test (PDF report URL)
router.post('/results/:testId', verifyJwt, requireRole(ROLES.LAB_TECH, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => { {
  const { testId } = req.params;
  const { reportUrl } = req.body;
  if (!reportUrl) return res.status(400).json({ error: 'reportUrl required' });
  try {
    // Ensure test exists
    const test = await prisma.labTest.findUnique({ where: { id: testId } });
    if (!test) return res.status(404).json({ error: 'Lab test not found' });
    const labResult = await prisma.labResult.create({
      data: { labTestId: testId, reportUrl },
    });
    // Link result to test via relation (already linked via foreign key)
    res.status(201).json(labResult);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create lab result' });
  }
});

// Get a lab result by ID
router.get('/results/:id', verifyJwt, requireRole(ROLES.LAB_TECH, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => { {
  const { id } = req.params;
  try {
    const labResult = await prisma.labResult.findUnique({ where: { id } });
    if (!labResult) return res.status(404).json({ error: 'Lab result not found' });
    res.json(labResult);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to fetch lab result' });
  }
});

export default router;
