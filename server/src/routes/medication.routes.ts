import { Router, type Request, type Response } from 'express'
import { authMiddleware } from '../middleware/auth'
import { createMedicationSchema, updateMedicationSchema } from '../validation/medication.schemas'
import { MedicationModel } from '../models/Medication'
import { getTodayMedications } from '../services/medication.service'

const router = Router()

// All medication routes require authentication
router.use(authMiddleware)

// GET /api/medications
router.get('/', async (req: Request, res: Response): Promise<void> => {
  const medications = await MedicationModel.find({ userId: req.userId }).sort({ createdAt: -1 })
  res.json({ medications })
})

// GET /api/medications/today
router.get('/today', async (req: Request, res: Response): Promise<void> => {
  const medications = await getTodayMedications(req.userId!)
  res.json({ medications })
})

// POST /api/medications
router.post('/', async (req: Request, res: Response): Promise<void> => {
  const result = createMedicationSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  const medication = await MedicationModel.create({ ...result.data, userId: req.userId })
  res.status(201).json({ medication })
})

// PUT /api/medications/:id
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  const result = updateMedicationSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  const medication = await MedicationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: result.data },
    { new: true, runValidators: true },
  )

  if (!medication) {
    res.status(404).json({ error: 'Medication not found' })
    return
  }
  res.json({ medication })
})

// PATCH /api/medications/:id/toggle
router.patch('/:id/toggle', async (req: Request, res: Response): Promise<void> => {
  const medication = await MedicationModel.findOne({ _id: req.params.id, userId: req.userId })
  if (!medication) {
    res.status(404).json({ error: 'Medication not found' })
    return
  }

  medication.isActive = !medication.isActive
  await medication.save()

  res.json({ medication })
})

// DELETE /api/medications/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  const medication = await MedicationModel.findOneAndDelete({
    _id: req.params.id,
    userId: req.userId,
  })

  if (!medication) {
    res.status(404).json({ error: 'Medication not found' })
    return
  }
  res.json({ message: 'Medication deleted' })
})

export default router
