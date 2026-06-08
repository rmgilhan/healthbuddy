import { Router, type Request, type Response } from 'express'
import { authMiddleware } from '../middleware/auth'
import { createAppointmentSchema, updateAppointmentSchema } from '../validation/appointment.schemas'
import {
  getAppointments,
  getUpcomingAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from '../services/appointment.service'

const router = Router()

// All appointment routes require authentication
router.use(authMiddleware)

// GET /api/appointments
router.get('/', async (req: Request, res: Response): Promise<void> => {
  const page  = parseInt(req.query.page  as string) || 1
  const limit = parseInt(req.query.limit as string) || 10
  const status = req.query.status as string | undefined

  const result = await getAppointments(req.userId!, page, limit, status)
  res.json(result)
})

// GET /api/appointments/upcoming
router.get('/upcoming', async (req: Request, res: Response): Promise<void> => {
  const appointment = await getUpcomingAppointment(req.userId!)
  res.json(appointment ?? null)
})

// POST /api/appointments
router.post('/', async (req: Request, res: Response): Promise<void> => {
  const result = createAppointmentSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  const appointment = await createAppointment(req.userId!, result.data)
  res.status(201).json({ appointment })
})

// PUT /api/appointments/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const result = updateAppointmentSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  const appointment = await updateAppointment(req.userId!, req.params.id, result.data)
  if (!appointment) {
    res.status(404).json({ error: 'Appointment not found' })
    return
  }
  res.json({ appointment })
})

// DELETE /api/appointments/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const appointment = await deleteAppointment(req.userId!, req.params.id)
  if (!appointment) {
    res.status(404).json({ error: 'Appointment not found' })
    return
  }
  res.json({ message: 'Appointment deleted' })
})

export default router
