import { CalendarDays, Clock, Pencil, Trash2 } from 'lucide-react'
import type { Appointment, AppointmentStatus } from '../../types'

interface AppointmentListProps {
  appointments: Appointment[]
  isLoading: boolean
  onEdit: (appointment: Appointment) => void
  onDelete: (appointmentId: string) => void
}

const statusStyles: Record<AppointmentStatus, string> = {
  upcoming: 'bg-primary-50 text-primary-700',
  completed: 'bg-teal-50 text-teal-700',
  cancelled: 'bg-red-50 text-red-700',
}

export default function AppointmentList({
  appointments,
  isLoading,
  onEdit,
  onDelete,
}: AppointmentListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card animate-pulse flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-40 rounded bg-slate-200" />
              <div className="h-3 w-28 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (appointments.length === 0) {
    return (
      <div className="card flex flex-col items-center py-12 text-center">
        <CalendarDays className="mb-3 h-10 w-10 text-slate-300" />
        <p className="font-medium text-slate-600">No appointments yet</p>
        <p className="mt-1 text-sm text-slate-400">
          Click &ldquo;Add Appointment&rdquo; to schedule your first visit.
        </p>
      </div>
    )
  }

  const sorted = [...appointments].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
  )

  return (
    <ul className="space-y-3" aria-label="Appointments list">
      {sorted.map((appt) => (
        <li key={appt._id} className="card flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50">
            <CalendarDays className="h-6 w-6 text-primary-600" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-slate-800">{appt.doctorName}</p>
                <p className="text-sm text-slate-600">{appt.reason}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${statusStyles[appt.status]}`}
              >
                {appt.status}
              </span>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <CalendarDays className="h-3.5 w-3.5" />
                {new Date(appt.date + 'T00:00:00').toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {formatTime(appt.time)}
              </span>
            </div>

            {appt.notes && (
              <p className="mt-1.5 text-xs text-slate-400 italic">{appt.notes}</p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              onClick={() => onEdit(appt)}
              aria-label={`Edit appointment with ${appt.doctorName}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              onClick={() => onDelete(appt._id)}
              aria-label={`Delete appointment with ${appt.doctorName}`}
              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </li>
      ))}
    </ul>
  )
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}
