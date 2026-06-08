import express, { type Request, type Response, type NextFunction } from 'express'
import cors from 'cors'
import authRoutes from './routes/auth.routes'
import appointmentRoutes from './routes/appointment.routes'
import medicationRoutes from './routes/medication.routes'
import notificationRoutes from './routes/notification.routes'

export function createApp() {
  const app = express()

  // CORS — accept one or more comma-separated origins from CLIENT_ORIGIN
  const allowedOrigins = (process.env.CLIENT_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean)

  app.use(
    cors({
      origin: (requestOrigin, callback) => {
        // Allow requests with no origin (e.g. curl, Postman, server-to-server)
        if (!requestOrigin) return callback(null, true)
        if (allowedOrigins.includes(requestOrigin)) return callback(null, true)
        callback(new Error(`CORS: origin '${requestOrigin}' not allowed`))
      },
      credentials: true,
    }),
  )

  app.use(express.json())

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' })
  })

  // API routes
  app.use('/api/auth', authRoutes)
  app.use('/api/appointments', appointmentRoutes)
  app.use('/api/medications', medicationRoutes)
  app.use('/api/notifications', notificationRoutes)

  // 404 handler
  app.use((_req: Request, res: Response) => {
    res.status(404).json({ error: 'Not found' })
  })

  // Global error handler
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack)
    res.status(500).json({ error: 'Internal server error' })
  })

  return app
}
