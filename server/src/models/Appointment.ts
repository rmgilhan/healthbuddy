import { Schema, model, type Document, type Types } from 'mongoose'

export interface IAppointment extends Document {
  userId: Types.ObjectId
  doctorName: string
  date: string   // YYYY-MM-DD
  time: string   // HH:MM
  reason: string
  notes: string
  status: 'upcoming' | 'completed' | 'cancelled'
  createdAt: Date
  updatedAt: Date
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    userId:     { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    doctorName: { type: String, required: true, trim: true },
    date:       { type: String, required: true },
    time:       { type: String, required: true },
    reason:     { type: String, required: true },
    notes:      { type: String, default: '' },
    status:     {
      type: String,
      enum: ['upcoming', 'completed', 'cancelled'],
      default: 'upcoming',
    },
  },
  { timestamps: true },
)

export const AppointmentModel = model<IAppointment>('Appointment', AppointmentSchema)
