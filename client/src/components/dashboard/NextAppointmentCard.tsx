import { CalendarDays, Clock, User, FileText } from 'lucide-react'
import type { Appointment } from '../../types'

interface NextAppointmentCardProps {
  appointment: Appointment | null
  isLoading: boolean
}

export default function NextAppointmentCard({ appointment, isLoading }: NextAppointmentCardProps) {
  if (isLoading) {
    return (
      <div className="card animate-pulse space-y-4">
        <div className="h-3 w-28 rounded-full bg-slate-200" />
        <div className="h-5 w-44 rounded-full bg-slate-200" />
        <div className="space-y-2.5">
          <div className="h-3.5 w-40 rounded-full bg-slate-200" />
          <div className="h-3.5 w-32 rounded-full bg-slate-200" />
          <div className="h-3.5 w-36 rounded-full bg-slate-200" />
        </div>
      </div>
    )
  }

  if (!appointment) {
    return (
      <div className="card flex flex-col items-center justify-center py-10 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
          <CalendarDays className="h-6 w-6 text-slate-400" />
        </div>
        <p className="font-semibold text-navy-900">No upcoming appointments</p>
        <p className="mt-1 text-sm text-slate-400">Add one to keep track of your visits.</p>
      </div>
    )
  }

  const formattedDate = new Date(appointment.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="card overflow-hidden">
      {/* Teal accent bar */}
      <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-teal-500 to-teal-400" />

      <p className="section-title mb-4 mt-1">Next Appointment</p>

      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50">
            <User className="h-4.5 w-4.5 text-teal-600" />
          </div>
          <span className="font-bold text-navy-900 text-base">{appointment.doctorName}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50">
            <CalendarDays className="h-4 w-4 text-slate-400" />
          </div>
          <span>{formattedDate}</span>
        </div>

        <div className="flex items-center gap-3 text-sm text-slate-600">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50">
            <Clock className="h-4 w-4 text-slate-400" />
          </div>
          <span>{formatTime(appointment.time)}</span>
        </div>

        {appointment.reason && (
          <div className="flex items-start gap-3 text-sm text-slate-600">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50">
              <FileText className="h-4 w-4 text-slate-400" />
            </div>
            <span className="pt-2">{appointment.reason}</span>
          </div>
        )}
      </div>
    </div>
  )
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}
