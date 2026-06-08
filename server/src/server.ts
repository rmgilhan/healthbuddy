import 'dotenv/config'
import { createApp } from './app'
import { connectDB } from './config/db'
import { startReminderWorker } from './workers/reminderWorker'

const PORT = process.env.PORT ?? 5000

async function main() {
  await connectDB()
  const app = createApp()
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
  // Start background cron after DB is connected
  startReminderWorker()
}

main().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
