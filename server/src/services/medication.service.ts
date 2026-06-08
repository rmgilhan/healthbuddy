import { MedicationModel, type IMedication } from '../models/Medication'

export interface TodayMedication extends ReturnType<IMedication['toObject']> {
  nextDoseTime: string
}

/**
 * Returns medications that are active and within their duration window for today.
 * Postconditions (Property 4):
 *   - Only medications where isActive === true
 *   - Only medications where startDate <= today
 *   - For 'days': startDate + duration days >= today
 *   - For 'months': startDate + duration months >= today
 *   - For 'ongoing': always included while isActive
 */
export async function getTodayMedications(userId: string): Promise<TodayMedication[]> {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const medications = await MedicationModel.find({ userId, isActive: true })

  return medications
    .filter((med) => {
      const start = new Date(med.startDate)
      start.setHours(0, 0, 0, 0)

      if (start > today) return false // hasn't started yet

      if (med.durationType === 'ongoing') return true

      const end = new Date(start)
      if (med.durationType === 'days') {
        end.setDate(end.getDate() + (med.duration ?? 0))
      } else if (med.durationType === 'months') {
        end.setMonth(end.getMonth() + (med.duration ?? 0))
      }

      return end >= today
    })
    .map((med) => ({
      ...med.toObject(),
      nextDoseTime: getNextDoseTime(med.specificTime),
    }))
}

/**
 * Returns the next upcoming dose time from an array of HH:MM strings.
 * If all times have passed for today, wraps to the first dose of the next day.
 * Property: always returns a value that is a member of the input array.
 */
export function getNextDoseTime(specificTimes: string[]): string {
  if (specificTimes.length === 0) return '00:00'

  const now = new Date()
  const currentMinutes = now.getHours() * 60 + now.getMinutes()

  const sorted = [...specificTimes].sort()

  for (const t of sorted) {
    const [h, m] = t.split(':').map(Number)
    if (h * 60 + m > currentMinutes) return t
  }

  // Wrap to first dose of next day
  return sorted[0]
}
