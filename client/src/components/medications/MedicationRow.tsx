import { Pencil, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import type { Medication } from '../../types'

interface MedicationRowProps {
  medication: Medication
  onEdit: (medication: Medication) => void
  onDelete: (medicationId: string) => void
  onToggleActive: (medicationId: string, isActive: boolean) => void
}

export default function MedicationRow({
  medication,
  onEdit,
  onDelete,
  onToggleActive,
}: MedicationRowProps) {
  const { _id, medName, frequency, specificTime, duration, durationType, isActive } = medication

  const frequencyLabel = frequency.replace(/_/g, ' ')
  const timeLabel = specificTime.join(', ') || '—'
  const durationLabel =
    durationType === 'ongoing'
      ? 'Ongoing'
      : `${duration} ${durationType}`

  return (
    <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
      <td className="px-4 py-3 font-medium text-slate-800">{medName}</td>
      <td className="px-4 py-3 text-sm text-slate-600 capitalize">{frequencyLabel}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{timeLabel}</td>
      <td className="px-4 py-3 text-sm text-slate-600">{durationLabel}</td>
      <td className="px-4 py-3">
        <button
          onClick={() => onToggleActive(_id, !isActive)}
          aria-label={isActive ? 'Deactivate medication' : 'Activate medication'}
          className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
            isActive
              ? 'bg-teal-50 text-teal-700 hover:bg-teal-100'
              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
          }`}
        >
          {isActive ? (
            <ToggleRight className="h-4 w-4" />
          ) : (
            <ToggleLeft className="h-4 w-4" />
          )}
          {isActive ? 'Active' : 'Inactive'}
        </button>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-2">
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
      </td>
    </tr>
  )
}
