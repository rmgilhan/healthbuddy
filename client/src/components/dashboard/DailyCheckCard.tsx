import { Pill, Clock } from 'lucide-react'
import type { TodayMedication } from '../../types'

interface DailyCheckCardProps {
  medications: TodayMedication[]
  isLoading: boolean
}

export default function DailyCheckCard({ medications, isLoading }: DailyCheckCardProps) {
  if (isLoading) {
    return (
      <div className="card animate-pulse space-y-4">
        <div className="h-3 w-24 rounded-full bg-slate-200" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-3.5 w-36 rounded-full bg-slate-200" />
              <div className="h-3 w-24 rounded-full bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="card overflow-hidden">
      {/* Navy accent bar */}
      <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-navy-700 to-navy-500" />

      <p className="section-title mb-4 mt-1">Daily Check</p>

      {medications.length === 0 ? (
        <div className="flex flex-col items-center py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
            <Pill className="h-6 w-6 text-slate-400" />
          </div>
          <p className="font-semibold text-navy-900">All clear!</p>
          <p className="mt-1 text-sm text-slate-400">No medications due today.</p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100/80">
          {medications.map((med) => (
            <li key={med._id} className="flex items-center gap-3 py-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50">
                <Pill className="h-5 w-5 text-teal-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="truncate font-semibold text-navy-900">{med.medName}</p>
                <p className="text-xs text-slate-500 capitalize mt-0.5">
                  {med.frequency.replace(/_/g, ' ')}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600">
                <Clock className="h-3.5 w-3.5 text-teal-500" />
                <span>{formatTime(med.nextDoseTime)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${period}`
}
