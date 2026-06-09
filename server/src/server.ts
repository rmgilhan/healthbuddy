//import 'dotenv/config'
import dotenv from 'dotenv'
import path from 'path'
import { createApp } from './app'
import { connectDB } from './config/db'
import { startReminderWorker } from './workers/reminderWorker'

// 🏆 Explicit path mapping
const envPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: envPath });

// 🚨 TEMPORARY DEBUG LOGS — This will print directly to your PM2 logs
console.log("=== 🔍 HEALTHBUDDY DEPLOYMENT DEBUG ===");
console.log("Looking for .env file at:", envPath);
console.log("Loaded CLIENT_ORIGIN value is:", process.env.CLIENT_ORIGIN);
console.log("=======================================");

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

