import { Router, Request, Response } from 'express';
import { prisma } from '../utils/prisma';
import { verifyJwt, requireRole } from '../middleware/auth';
import { ROLES } from '../utils/roles';

export const appointmentsRouter = Router();

// Create a new appointment
appointmentsRouter.post('/', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { patientId, doctorId, hospitalId, scheduledAt, status } = req.body;
  if (!patientId || !doctorId || !hospitalId || !scheduledAt) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  try {
    const appointment = await prisma.appointment.create({
      data: {
        patientId,
        doctorId,
        hospitalId,
        scheduledAt: new Date(scheduledAt),
        status: status ?? 'pending',
      },
    });
    res.status(201).json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create appointment' });
  }
});

// Get appointment by ID
appointmentsRouter.get('/appointments/:id', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.NURSE, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const appointment = await prisma.appointment.findUnique({ where: { id } });
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    res.json(appointment);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
});

// List appointments for a doctor (query param doctorId)
appointmentsRouter.get('/appointments', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.NURSE, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { doctorId } = req.query as { doctorId?: string };
  try {
    const where = doctorId ? { doctorId } : {};
    const appointments = await prisma.appointment.findMany({ where });
    res.json(appointments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to list appointments' });
  }
});

// Update an appointment
appointmentsRouter.put('/:id', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { scheduledAt, status } = req.body;
  try {
    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
        ...(status && { status }),
      },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update appointment' });
  }
});

// Delete an appointment
appointmentsRouter.delete('/:id', verifyJwt, requireRole(ROLES.DOCTOR, ROLES.SUPER_ADMIN), async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    await prisma.appointment.delete({ where: { id } });
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
});

export default appointmentsRouter;
