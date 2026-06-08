import { Router, type Request, type Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { registerSchema, loginSchema } from '../validation/auth.schemas'
import { UserModel } from '../models/User'
import { authMiddleware } from '../middleware/auth'

const router = Router()

// POST /api/auth/register
router.post('/register', async (req: Request, res: Response): Promise<void> => {
  const result = registerSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({
      error: 'Validation failed',
      details: result.error.errors.map((e) => ({ field: e.path.join('.'), message: e.message })),
    })
    return
  }

  const { name, email, password } = result.data

  const existing = await UserModel.findOne({ email })
  if (existing) {
    res.status(409).json({ error: 'An account with this email already exists' })
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const user = await UserModel.create({ name, email, passwordHash })

  const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  })

  res.status(201).json({
    user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
    token,
  })
})

// POST /api/auth/login
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  const result = loginSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: 'Validation failed' })
    return
  }

  const { email, password } = result.data

  const user = await UserModel.findOne({ email })
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash)
  if (!isMatch) {
    res.status(401).json({ error: 'Invalid email or password' })
    return
  }

  const token = jwt.sign({ userId: user._id.toString() }, process.env.JWT_SECRET!, {
    expiresIn: '7d',
  })

  res.json({
    user: { _id: user._id, name: user.name, email: user.email, createdAt: user.createdAt },
    token,
  })
})

// GET /api/auth/me
router.get('/me', authMiddleware, async (req: Request, res: Response): Promise<void> => {
  const user = await UserModel.findById(req.userId).select('-passwordHash')
  if (!user) {
    res.status(404).json({ error: 'User not found' })
    return
  }
  res.json({ user })
})

export default router
