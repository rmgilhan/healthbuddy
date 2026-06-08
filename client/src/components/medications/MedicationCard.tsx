import { Pencil, Trash2, ToggleLeft, ToggleRight, Clock, Calendar, Activity } from 'lucide-react'
import type { Medication } from '../../types'

interface MedicationCardProps {
  medication: Medication
  onEdit: (medication: Medication) => void
  onDelete: (medicationId: string) => void
  onToggleActive: (medicationId: string, isActive: boolean) => void
}

export default function MedicationCard({
  medication,
  onEdit,
  onDelete,
  onToggleActive,
}: MedicationCardProps) {
  const { _id, medName, frequency, specificTime, duration, durationType, isActive } = medication

  const frequencyLabel = frequency.replace(/_/g, ' ')
  const timeLabel = specificTime.length > 0 ? specificTime.join(', ') : '—'
  const durationLabel =
    durationType === 'ongoing' ? 'Ongoing' : `${duration} ${durationType}`

  return (
    <div className="p-4 space-y-3">
      {/* Header row: name + actions */}
      <div className="flex items-start justify-between gap-2">
        <p className="font-semibold text-slate-800 text-base leading-tight">{medName}</p>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(medication)}
            aria-label={`Edit ${medName}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            onClick={() => onDelete(_id)}
            aria-label={`Delete ${medName}`}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Detail rows */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
        <div className="flex items-center gap-1.5 text-slate-500">
          <Activity className="h-3.5 w-3.5 shrink-0" />
          <span className="capitalize">{frequencyLabel}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>{timeLabel}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-500 col-span-2">
          <Calendar className="h-3.5 w-3.5 shrink-0" />
          <span>{durationLabel}</span>
        </div>
      </div>

      {/* Status toggle */}
      <button
        onClick={() => onToggleActive(_id, !isActive)}
        aria-label={isActive ? 'Deactivate medication' : 'Activate medication'}
        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
          isActive
            ? 'bg-teal-50 text-teal-700 hover:bg-teal-100'
            : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
        }`}
      >
        {isActive ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
        {isActive ? 'Active' : 'Inactive'}
      </button>
    </div>
  )
}
