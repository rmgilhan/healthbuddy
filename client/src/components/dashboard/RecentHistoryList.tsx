import { CalendarDays } from 'lucide-react'
import type { Appointment, AppointmentStatus } from '../../types'

interface RecentHistoryListProps {
  appointments: Appointment[]
  isLoading: boolean
  limit?: number
}

const statusStyles: Record<AppointmentStatus, string> = {
  upcoming:  'badge-upcoming',
  completed: 'badge-completed',
  cancelled: 'badge-cancelled',
}

export default function RecentHistoryList({
  appointments,
  isLoading,
  limit = 5,
}: RecentHistoryListProps) {
  const recent = [...appointments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, limit)

  if (isLoading) {
    return (
      <div className="card space-y-4">
        <div className="h-3 w-28 rounded-full bg-slate-200 animate-pulse" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 animate-pulse">
            <div className="h-10 w-10 rounded-xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-40 rounded-full bg-slate-200" />
              <div className="h-3 w-28 rounded-full bg-slate-200" />
            </div>
            <div className="h-5 w-16 rounded-full bg-slate-200" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="card">
      <p className="section-title mb-5">Recent History</p>

      {recent.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
            <CalendarDays className="h-6 w-6 text-slate-400" />
          </div>
          <p className="font-semibold text-navy-900">No history yet</p>
          <p className="mt-1 text-sm text-slate-400">Your past appointments will appear here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100/80">
          {recent.map((appt) => (
            <li key={appt._id} className="flex items-center gap-4 py-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-50">
                <CalendarDays className="h-5 w-5 text-navy-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-semibold text-navy-900">{appt.doctorName}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {new Date(appt.date + 'T00:00:00').toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}{' '}
                  · {appt.reason}
                </p>
              </div>
              <span className={`shrink-0 capitalize ${statusStyles[appt.status]}`}>
                {appt.status}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
