import { AppointmentModel } from '../models/Appointment'
import type { CreateAppointmentInput, UpdateAppointmentInput } from '../validation/appointment.schemas'

export async function getAppointments(
  userId: string,
  page = 1,
  limit = 10,
  status?: string,
) {
  const filter: Record<string, unknown> = { userId }
  if (status) filter.status = status

  const skip = (page - 1) * limit
  const [appointments, total] = await Promise.all([
    AppointmentModel.find(filter).sort({ date: -1, time: -1 }).skip(skip).limit(limit),
    AppointmentModel.countDocuments(filter),
  ])

  return {
    appointments,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  }
}

export async function getUpcomingAppointment(userId: string) {
  const today = new Date().toISOString().split('T')[0]

  return AppointmentModel.findOne({
    userId,
    status: 'upcoming',
    date: { $gte: today },
  }).sort({ date: 1, time: 1 })
}

export async function createAppointment(userId: string, data: CreateAppointmentInput) {
  return AppointmentModel.create({ ...data, userId })
}

export async function updateAppointment(
  userId: string,
  id: string,
  data: UpdateAppointmentInput,
) {
  return AppointmentModel.findOneAndUpdate(
    { _id: id, userId }, // userId filter enforces ownership
    { $set: data },
    { new: true, runValidators: true },
  )
}

export async function deleteAppointment(userId: string, id: string) {
  return AppointmentModel.findOneAndDelete({ _id: id, userId })
}
