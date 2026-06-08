import { z } from 'zod'

const frequencyEnum = z.enum([
  'once_daily',
  'twice_daily',
  'three_times_daily',
  'every_8_hours',
  'every_12_hours',
  'as_needed',
  'custom',
])

const durationTypeEnum = z.enum(['days', 'months', 'ongoing'])

export const createMedicationSchema = z
  .object({
    medName:      z.string().min(1, 'Medicine name is required').trim(),
    frequency:    frequencyEnum,
    specificTime: z.array(z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM')),
    durationType: durationTypeEnum,
    duration:     z.number().int().positive().optional().nullable(),
    startDate:    z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Start date must be YYYY-MM-DD'),
  })
  .refine(
    (d) => d.frequency === 'as_needed' || d.specificTime.length > 0,
    { message: 'At least one specific time is required', path: ['specificTime'] },
  )
  .refine(
    (d) => d.durationType === 'ongoing' || (d.duration !== undefined && d.duration !== null && d.duration > 0),
    { message: 'Duration must be a positive integer for days/months', path: ['duration'] },
  )

export const updateMedicationSchema = z
  .object({
    medName:      z.string().min(1).trim().optional(),
    frequency:    frequencyEnum.optional(),
    specificTime: z.array(z.string().regex(/^\d{2}:\d{2}$/)).optional(),
    durationType: durationTypeEnum.optional(),
    duration:     z.number().int().positive().optional().nullable(),
    startDate:    z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    isActive:     z.boolean().optional(),
  })

export type CreateMedicationInput = z.infer<typeof createMedicationSchema>
export type UpdateMedicationInput = z.infer<typeof updateMedicationSchema>
