import { Schema, model, type Document, type Types } from 'mongoose'

export interface IMedication extends Document {
  userId: Types.ObjectId
  medName: string
  frequency: string
  specificTime: string[]
  duration: number | null
  durationType: 'days' | 'months' | 'ongoing'
  startDate: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

const MedicationSchema = new Schema<IMedication>(
  {
    userId:       { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    medName:      { type: String, required: true, trim: true },
    frequency:    { type: String, required: true },
    specificTime: { type: [String], required: true },
    duration:     { type: Number, default: null },
    durationType: {
      type: String,
      enum: ['days', 'months', 'ongoing'],
      required: true,
    },
    startDate:    { type: String, required: true },
    isActive:     { type: Boolean, default: true },
  },
  { timestamps: true },
)

export const MedicationModel = model<IMedication>('Medication', MedicationSchema)
