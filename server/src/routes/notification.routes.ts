import { Router, type Request, type Response } from 'express'
import { NotificationModel } from '../models/Notification'
import { authMiddleware } from '../middleware/auth'

const router = Router()

// All notification routes require authentication
router.use(authMiddleware)

/**
 * GET /api/notifications
 * Returns all unread notifications for the authenticated user,
 * sorted by scheduledFor ascending (soonest first).
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  const notifications = await NotificationModel.find({
    userId: req.userId,
    isRead: false,
  })
    .sort({ scheduledFor: 1 })
    .lean()

  res.json({ notifications })
})

/**
 * PATCH /api/notifications/:id/read
 * Marks a single notification as read. Only the owning user can do this.
 */
router.patch('/:id/read', async (req: Request, res: Response): Promise<void> => {
  const notification = await NotificationModel.findOneAndUpdate(
    { _id: req.params.id, userId: req.userId },
    { $set: { isRead: true } },
    { new: true },
  )

  if (!notification) {
    res.status(404).json({ error: 'Notification not found' })
    return
  }

  res.json({ notification })
})

/**
 * PATCH /api/notifications/read-all
 * Marks all unread notifications for the user as read.
 */
router.patch('/read-all', async (req: Request, res: Response): Promise<void> => {
  await NotificationModel.updateMany(
    { userId: req.userId, isRead: false },
    { $set: { isRead: true } },
  )

  res.json({ message: 'All notifications marked as read' })
})

export default router
