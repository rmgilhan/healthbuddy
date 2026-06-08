import { Pill } from 'lucide-react'
import type { Medication } from '../../types'
import MedicationRow from './MedicationRow'
import MedicationCard from './MedicationCard'

interface MedicationTableProps {
  medications: Medication[]
  isLoading: boolean
  onEdit: (medication: Medication) => void
  onDelete: (medicationId: string) => void
  onToggleActive: (medicationId: string, isActive: boolean) => void
}

const columns = ['Medicine Name', 'Frequency', 'Time', 'Duration', 'Status', 'Actions']

const EmptyState = ({ colSpan }: { colSpan: number }) => (
  <tr>
    <td colSpan={colSpan} className="px-4 py-12 text-center">
      <div className="flex flex-col items-center gap-2">
        <Pill className="h-10 w-10 text-slate-300" />
        <p className="font-medium text-slate-500">No medications added yet</p>
        <p className="text-sm text-slate-400">Click &ldquo;Add Medication&rdquo; to get started.</p>
      </div>
    </td>
  </tr>
)

const EmptyCardState = () => (
  <div className="flex flex-col items-center gap-2 py-12">
    <Pill className="h-10 w-10 text-slate-300" />
    <p className="font-medium text-slate-500">No medications added yet</p>
    <p className="text-sm text-slate-400">Click &ldquo;Add Medication&rdquo; to get started.</p>
  </div>
)

export default function MedicationTable({
  medications,
  isLoading,
  onEdit,
  onDelete,
  onToggleActive,
}: MedicationTableProps) {
  return (
    <div className="card overflow-hidden p-0">
      {/* ── Mobile card list (hidden on md+) ── */}
      <div className="md:hidden">
        {isLoading ? (
          <div className="divide-y divide-slate-100">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse space-y-2 p-4">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="h-3 w-1/2 rounded bg-slate-200" />
                <div className="h-3 w-1/3 rounded bg-slate-200" />
              </div>
            ))}
          </div>
        ) : medications.length === 0 ? (
          <EmptyCardState />
        ) : (
          <div className="divide-y divide-slate-100">
            {medications.map((med) => (
              <MedicationCard
                key={med._id}
                medication={med}
                onEdit={onEdit}
                onDelete={onDelete}
                onToggleActive={onToggleActive}
              />
            ))}
          </div>
        )}
      </div>

      {/* ── Desktop table (hidden below md) ── */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left" aria-label="Medications list">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              {columns.map((col) => (
                <th
                  key={col}
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i} className="border-b border-slate-100 animate-pulse">
                  {columns.map((col) => (
                    <td key={col} className="px-4 py-3">
                      <div className="h-4 rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))
            ) : medications.length === 0 ? (
              <EmptyState colSpan={columns.length} />
            ) : (
              medications.map((med) => (
                <MedicationRow
                  key={med._id}
                  medication={med}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleActive={onToggleActive}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
