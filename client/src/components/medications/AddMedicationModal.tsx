import { useState, useEffect, type FormEvent } from 'react'
import { Plus, Minus } from 'lucide-react'
import { z } from 'zod'
import Modal from '../ui/Modal'
import type { Medication, CreateMedicationInput, FrequencyType, DurationType } from '../../types'

interface AddMedicationModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: CreateMedicationInput) => Promise<void>
  editingMedication?: Medication | null
}

const medicationSchema = z
  .object({
    medName: z.string().min(1, 'Medicine name is required'),
    frequency: z.enum([
      'once_daily', 'twice_daily', 'three_times_daily',
      'every_8_hours', 'every_12_hours', 'as_needed', 'custom',
    ]),
    specificTime: z.array(z.string().regex(/^\d{2}:\d{2}$/, 'Invalid time format')),
    durationType: z.enum(['days', 'months', 'ongoing']),
    duration: z.number().int().positive().optional(),
    startDate: z.string().min(1, 'Start date is required'),
  })
  .refine(
    (d) => d.frequency === 'as_needed' || d.specificTime.length > 0,
    { message: 'At least one time is required', path: ['specificTime'] },
  )
  .refine(
    (d) => d.durationType === 'ongoing' || (d.duration !== undefined && d.duration > 0),
    { message: 'Duration is required', path: ['duration'] },
  )

const FREQUENCY_OPTIONS: { value: FrequencyType; label: string }[] = [
  { value: 'once_daily', label: 'Once daily' },
  { value: 'twice_daily', label: 'Twice daily' },
  { value: 'three_times_daily', label: 'Three times daily' },
  { value: 'every_8_hours', label: 'Every 8 hours' },
  { value: 'every_12_hours', label: 'Every 12 hours' },
  { value: 'as_needed', label: 'As needed' },
  { value: 'custom', label: 'Custom' },
]

const DURATION_OPTIONS: { value: DurationType; label: string }[] = [
  { value: 'days', label: 'Days' },
  { value: 'months', label: 'Months' },
  { value: 'ongoing', label: 'Ongoing' },
]

export default function AddMedicationModal({
  isOpen,
  onClose,
  onSave,
  editingMedication,
}: AddMedicationModalProps) {
  const [medName, setMedName] = useState('')
  const [frequency, setFrequency] = useState<FrequencyType>('once_daily')
  const [specificTime, setSpecificTime] = useState<string[]>(['08:00'])
  const [durationType, setDurationType] = useState<DurationType>('days')
  const [duration, setDuration] = useState<string>('30')
  const [startDate, setStartDate] = useState(todayISO())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSaving, setIsSaving] = useState(false)

  // Populate form when editing
  useEffect(() => {
    if (editingMedication) {
      setMedName(editingMedication.medName)
      setFrequency(editingMedication.frequency)
      setSpecificTime(editingMedication.specificTime)
      setDurationType(editingMedication.durationType)
      setDuration(editingMedication.duration?.toString() ?? '')
      setStartDate(editingMedication.startDate)
    } else {
      resetForm()
    }
  }, [editingMedication, isOpen])

  function resetForm() {
    setMedName('')
    setFrequency('once_daily')
    setSpecificTime(['08:00'])
    setDurationType('days')
    setDuration('30')
    setStartDate(todayISO())
    setErrors({})
  }

  function addTimeSlot() {
    setSpecificTime((prev) => [...prev, '08:00'])
  }

  function removeTimeSlot(index: number) {
    setSpecificTime((prev) => prev.filter((_, i) => i !== index))
  }

  function updateTimeSlot(index: number, value: string) {
    setSpecificTime((prev) => prev.map((t, i) => (i === index ? value : t)))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors({})

    const payload = {
      medName,
      frequency,
      specificTime,
      durationType,
      duration: durationType !== 'ongoing' ? parseInt(duration, 10) : undefined,
      startDate,
    }

    const result = medicationSchema.safeParse(payload)
    if (!result.success) {
      const errs: Record<string, string> = {}
      result.error.errors.forEach((err) => {
        errs[err.path.join('.')] = err.message
      })
      setErrors(errs)
      return
    }

    setIsSaving(true)
    try {
      await onSave(result.data as CreateMedicationInput)
      resetForm()
    } catch {
      setErrors({ api: 'Failed to save medication. Please try again.' })
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingMedication ? 'Edit Medication' : 'Add Medication'}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Medicine Name */}
        <div>
          <label htmlFor="medName" className="label">Medicine name</label>
          <input
            id="medName"
            type="text"
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            className={`input-field ${errors.medName ? 'border-red-400' : ''}`}
            placeholder="e.g. Vitamin C"
          />
          {errors.medName && <p className="mt-1 text-xs text-red-600">{errors.medName}</p>}
        </div>

        {/* Frequency */}
        <div>
          <label htmlFor="frequency" className="label">Frequency</label>
          <select
            id="frequency"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value as FrequencyType)}
            className="input-field"
          >
            {FREQUENCY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Specific Times */}
        {frequency !== 'as_needed' && (
          <div>
            <label className="label">Time(s)</label>
            <div className="space-y-2">
              {specificTime.map((t, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input
                    type="time"
                    value={t}
                    onChange={(e) => updateTimeSlot(i, e.target.value)}
                    className="input-field flex-1"
                    aria-label={`Dose time ${i + 1}`}
                  />
                  {specificTime.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeTimeSlot(i)}
                      aria-label="Remove time slot"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addTimeSlot}
                className="flex items-center gap-1 text-sm text-primary-600 hover:text-primary-700"
              >
                <Plus className="h-4 w-4" /> Add time
              </button>
            </div>
            {errors.specificTime && (
              <p className="mt-1 text-xs text-red-600">{errors.specificTime}</p>
            )}
          </div>
        )}

        {/* Duration Type */}
        <div>
          <label htmlFor="durationType" className="label">Duration type</label>
          <select
            id="durationType"
            value={durationType}
            onChange={(e) => setDurationType(e.target.value as DurationType)}
            className="input-field"
          >
            {DURATION_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Duration number (conditional) */}
        {durationType !== 'ongoing' && (
          <div>
            <label htmlFor="duration" className="label">
              Duration ({durationType})
            </label>
            <input
              id="duration"
              type="number"
              min={1}
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className={`input-field ${errors.duration ? 'border-red-400' : ''}`}
              placeholder="e.g. 30"
            />
            {errors.duration && <p className="mt-1 text-xs text-red-600">{errors.duration}</p>}
          </div>
        )}

        {/* Start Date */}
        <div>
          <label htmlFor="startDate" className="label">Start date</label>
          <input
            id="startDate"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className={`input-field ${errors.startDate ? 'border-red-400' : ''}`}
          />
          {errors.startDate && <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>}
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
            {isSaving ? 'Saving…' : editingMedication ? 'Save changes' : 'Add medication'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function todayISO(): string {
  return new Date().toISOString().split('T')[0]
}
