import { useState, useEffect, type FormEvent } from 'react'
import { z } from 'zod'
import Modal from '../ui/Modal'
import type { Appointment, CreateAppointmentInput } from '../../types'

interface AddAppointmentModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: CreateAppointmentInput) => Promise<void>
  editingAppointment?: Appointment | null
}

const appointmentSchema = z.object({
  doctorName: z.string().min(1, 'Doctor name is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format'),
  reason: z.string().min(1, 'Reason is required'),
  notes: z.string().optional(),
})

export default function AddAppointmentModal({
  isOpen,
  onClose,
  onSave,
  editingAppointment,
}: AddAppointmentModalProps) {
  const [doctorName, setDoctorName] = useState('')
  const [date, setDate] = useState(todayISO())
  const [time, setTime] = useState('09:00')
  const [reason, setReason] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    if (editingAppointment) {
      setDoctorName(editingAppointment.doctorName)
      setDate(editingAppointment.date)
      setTime(editingAppointment.time)
      setReason(editingAppointment.reason)
      setNotes(editingAppointment.notes ?? '')
    } else {
      resetForm()
    }
  }, [editingAppointment, isOpen])

  function resetForm() {
    setDoctorName('')
    setDate(todayISO())
    setTime('09:00')
    setReason('')
    setNotes('')
    setErrors({})
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})

    const result = appointmentSchema.safeParse({ doctorName, date, time, reason, notes: notes || undefined })
    if (!result.success) {
      const errs: Record<string, string> = {}
      result.error.errors.forEach((err) => {
        errs[err.path[0] as string] = err.message
      })
      setErrors(errs)
      return
    }

    setIsSaving(true)
    try {
      await onSave(result.data)
      resetForm()
    } catch {
      setErrors({ api: 'Failed to save appointment. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingAppointment ? 'Edit Appointment' : 'Add Appointment'}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="doctorName" className="label">Doctor name</label>
          <input
            id="doctorName"
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            className={`input-field ${errors.doctorName ? 'border-red-400' : ''}`}
            placeholder="Dr. Jane Smith"
          />
          {errors.doctorName && <p className="mt-1 text-xs text-red-600">{errors.doctorName}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="appt-date" className="label">Date</label>
            <input
              id="appt-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={`input-field ${errors.date ? 'border-red-400' : ''}`}
            />
            {errors.date && <p className="mt-1 text-xs text-red-600">{errors.date}</p>}
          </div>
          <div>
            <label htmlFor="appt-time" className="label">Time</label>
            <input
              id="appt-time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={`input-field ${errors.time ? 'border-red-400' : ''}`}
            />
            {errors.time && <p className="mt-1 text-xs text-red-600">{errors.time}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="reason" className="label">Reason for visit</label>
          <input
            id="reason"
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className={`input-field ${errors.reason ? 'border-red-400' : ''}`}
            placeholder="e.g. Annual check-up"
          />
          {errors.reason && <p className="mt-1 text-xs text-red-600">{errors.reason}</p>}
        </div>

        <div>
          <label htmlFor="notes" className="label">
            Notes <span className="text-slate-400">(optional)</span>
          </label>
          <textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="input-field resize-none"
            rows={3}
            placeholder="Any additional notes…"
          />
        </div>

        {errors.api && (
          <div role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 border border-red-200">
            {errors.api}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="btn-primary">
            {isSaving ? 'Saving…' : editingAppointment ? 'Save changes' : 'Add appointment'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}
