import { z } from 'zod'

export const createAppointmentSchema = z.object({
  doctorName: z.string().min(1, 'Doctor name is required').trim(),
  date:       z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  time:       z.string().regex(/^\d{2}:\d{2}$/, 'Time must be HH:MM'),
  reason:     z.string().min(1, 'Reason is required'),
  notes:      z.string().optional(),
})

export const updateAppointmentSchema = createAppointmentSchema.partial().extend({
  status: z.enum(['upcoming', 'completed', 'cancelled']).optional(),
})

export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>
