import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useMedications } from '../hooks/useMedications'
import MedicationTable from '../components/medications/MedicationTable'
import AddMedicationModal from '../components/medications/AddMedicationModal'
import type { Medication, CreateMedicationInput } from '../types'

export default function MedicationsPage() {
  const { medications, isLoading, createMedication, updateMedication, deleteMedication, toggleActive } =
    useMedications()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingMedication, setEditingMedication] = useState<Medication | null>(null)

  function handleEdit(medication: Medication) {
    setEditingMedication(medication)
    setIsModalOpen(true)
  }

  function handleCloseModal() {
    setIsModalOpen(false)
    setEditingMedication(null)
  }

  async function handleSave(data: CreateMedicationInput) {
    if (editingMedication) {
      await updateMedication(editingMedication._id, data)
    } else {
      await createMedication(data)
    }
    handleCloseModal()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Medications</h1>
          <p className="mt-1 text-sm text-slate-500">Manage your prescriptions and supplements.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
          aria-label="Add new medication"
        >
          <Plus className="h-4 w-4" />
          Add Medication
        </button>
      </div>

      <MedicationTable
        medications={medications}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={deleteMedication}
        onToggleActive={toggleActive}
      />

      <AddMedicationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        editingMedication={editingMedication}
      />
    </div>
  )
}
