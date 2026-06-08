import cron from 'node-cron'
import { AppointmentModel } from '../models/Appointment'
import { MedicationModel } from '../models/Medication'
import { NotificationModel } from '../models/Notification'
import { UserModel } from '../models/User'
import {
  sendEmail,
  buildAppointmentEmail,
  buildMedicationEmail,
} from '../services/email.service'

/**
 * Runs every 15 minutes.
 * Looks for appointments and medications scheduled within the next 60 minutes,
 * creates an in-app Notification document (deduplicated), and sends an email.
 */
export function startReminderWorker(): void {
  cron.schedule('*/15 * * * *', async () => {
    console.log('[ReminderWorker] Running reminder check…')
    try {
      await Promise.all([checkAppointments(), checkMedications()])
      console.log('[ReminderWorker] Done.')
    } catch (err) {
      console.error('[ReminderWorker] Error:', err)
    }
  })

  console.log('[ReminderWorker] Scheduled — runs every 15 minutes.')
}

// ── Appointments ──────────────────────────────────────────────────────────────

async function checkAppointments(): Promise<void> {
  const now = new Date()
  const in60 = new Date(now.getTime() + 60 * 60 * 1000)

  const todayStr = toDateString(now)
  const tomorrowStr = toDateString(in60)

  const candidates = await AppointmentModel.find({
    status: 'upcoming',
    date: { $in: Array.from(new Set([todayStr, tomorrowStr])) },
  }).lean()

  for (const appt of candidates) {
    const scheduledFor = combineDatetime(appt.date, appt.time)
    if (scheduledFor <= now || scheduledFor > in60) continue

    const formattedTime = formatTime(appt.time)
    const message = `Reminder: Appointment with ${appt.doctorName} at ${formattedTime}${appt.reason ? ` for ${appt.reason}` : ''}.`

    const inserted = await upsertNotification({
      userId: appt.userId,
      message,
      type: 'checkup',
      scheduledFor,
      sourceId: appt._id as any,
      sourceModel: 'Appointment',
    })

    // Only send email when a new notification was actually created
    if (inserted) {
      const user = await UserModel.findById(appt.userId).select('name email').lean()
      if (user?.email) {
        const { subject, html } = buildAppointmentEmail({
          userName: user.name,
          doctorName: appt.doctorName,
          date: appt.date,
          time: formattedTime,
          reason: appt.reason,
        })
        await sendEmail({ to: user.email, subject, html })
      }
    }
  }
}

// ── Medications ───────────────────────────────────────────────────────────────

async function checkMedications(): Promise<void> {
  const now = new Date()
  const in60 = new Date(now.getTime() + 60 * 60 * 1000)
  const todayStr = toDateString(now)

  const medications = await MedicationModel.find({ isActive: true }).lean()

  for (const med of medications) {
    if (med.startDate > todayStr) continue
    if (!isActiveToday(med.startDate, med.duration, med.durationType)) continue

    for (const timeStr of med.specificTime) {
      const scheduledFor = combineDatetime(todayStr, timeStr)
      if (scheduledFor <= now || scheduledFor > in60) continue

      const formattedTime = formatTime(timeStr)
      const frequencyLabel = med.frequency.replace(/_/g, ' ')
      const message = `Reminder: Time to take ${med.medName} (${frequencyLabel}) at ${formattedTime}.`

      const inserted = await upsertNotification({
        userId: med.userId,
        message,
        type: 'medication',
        scheduledFor,
        sourceId: med._id as any,
        sourceModel: 'Medication',
      })

      if (inserted) {
        const user = await UserModel.findById(med.userId).select('name email').lean()
        if (user?.email) {
          const { subject, html } = buildMedicationEmail({
            userName: user.name,
            medName: med.medName,
            frequency: frequencyLabel,
            time: formattedTime,
          })
          await sendEmail({ to: user.email, subject, html })
        }
      }
    }
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────

interface UpsertPayload {
  userId: any
  message: string
  type: 'checkup' | 'medication'
  scheduledFor: Date
  sourceId: any
  sourceModel: 'Appointment' | 'Medication'
}

/**
 * Insert a notification only if one doesn't already exist.
 * Returns true if a new document was inserted, false if it already existed.
 */
async function upsertNotification(payload: UpsertPayload): Promise<boolean> {
  try {
    const result = await NotificationModel.updateOne(
      { sourceId: payload.sourceId, scheduledFor: payload.scheduledFor },
      { $setOnInsert: payload },
      { upsert: true },
    )
    return result.upsertedCount > 0
  } catch (err: any) {
    if (err?.code === 11000) return false  // duplicate — already exists
    throw err
  }
}

function toDateString(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function combineDatetime(dateStr: string, timeStr: string): Date {
  return new Date(`${dateStr}T${timeStr}:00`)
}

function formatTime(timeStr: string): string {
  const [h, m] = timeStr.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}

function isActiveToday(
  startDate: string,
  duration: number | null,
  durationType: string,
): boolean {
  if (durationType === 'ongoing') return true
  if (!duration) return false

  const start = new Date(startDate + 'T00:00:00')
  const end = new Date(start)

  if (durationType === 'days') end.setDate(end.getDate() + duration)
  else if (durationType === 'months') end.setMonth(end.getMonth() + duration)

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return end >= today
}
