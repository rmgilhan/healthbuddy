// --- User ---

export interface User {
  _id: string
  name: string
  email: string
  createdAt: string
}

export interface AuthUser extends User {
  token: string
}

// --- Appointment ---

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled'

export interface Appointment {
  _id: string
  userId: string
  doctorName: string
  date: string
  time: string
  reason: string
  notes?: string
  status: AppointmentStatus
  createdAt: string
  updatedAt: string
}

export interface CreateAppointmentInput {
  doctorName: string
  date: string
  time: string
  reason: string
  notes?: string
}

// --- Medication ---

export type FrequencyType =
  | 'once_daily'
  | 'twice_daily'
  | 'three_times_daily'
  | 'every_8_hours'
  | 'every_12_hours'
  | 'as_needed'
  | 'custom'

export type DurationType = 'days' | 'months' | 'ongoing'

export interface Medication {
  _id: string
  userId: string
  medName: string
  frequency: FrequencyType
  specificTime: string[]
  duration: number | null
  durationType: DurationType
  startDate: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface TodayMedication extends Medication {
  nextDoseTime: string
}

export interface CreateMedicationInput {
  medName: string
  frequency: FrequencyType
  specificTime: string[]
  duration?: number
  durationType: DurationType
  startDate: string
}
