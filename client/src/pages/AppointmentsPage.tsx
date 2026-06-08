import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAppointments } from '../hooks/useAppointments'
import AppointmentList from '../components/appointments/AppointmentList'
import AddAppointmentModal from '../components/appointments/AddAppointmentModal'
import type { Appointment, CreateAppointmentInput } from '../types'

export default function AppointmentsPage() {
  const { appointments, isLoading, createAppointment, updateAppointment, deleteAppointment } =
    useAppointments()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null)

  function handleEdit(appointment: Appointment) {
    setEditingAppointment(appointment)
    setIsModalOpen(true)
  }

  function handleCloseModal() {
    setIsModalOpen(false)
    setEditingAppointment(null)
  }

  async function handleSave(data: CreateAppointmentInput) {
    if (editingAppointment) {
      await updateAppointment(editingAppointment._id, data)
    } else {
      await createAppointment(data)
    }
    handleCloseModal()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
          <p className="mt-1 text-sm text-slate-500">Track your doctor visits and consultations.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary"
          aria-label="Add new appointment"
        >
          <Plus className="h-4 w-4" />
          Add Appointment
        </button>
      </div>

      <AppointmentList
        appointments={appointments}
        isLoading={isLoading}
        onEdit={handleEdit}
        onDelete={deleteAppointment}
      />

      <AddAppointmentModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSave}
        editingAppointment={editingAppointment}
      />
    </div>
  )
}
