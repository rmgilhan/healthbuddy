import { Schema, model, type Document, type Types } from 'mongoose'

export type NotificationType = 'checkup' | 'medication'

export interface INotification extends Document {
  userId: Types.ObjectId
  message: string
  type: NotificationType
  scheduledFor: Date
  isRead: boolean
  // Reference to the source document so we can deduplicate
  sourceId: Types.ObjectId
  sourceModel: 'Appointment' | 'Medication'
  createdAt: Date
  updatedAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    userId:      { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    message:     { type: String, required: true },
    type:        { type: String, enum: ['checkup', 'medication'], required: true },
    scheduledFor:{ type: Date, required: true },
    isRead:      { type: Boolean, default: false, index: true },
    // Deduplication: one notification per source document per scheduled time
    sourceId:    { type: Schema.Types.ObjectId, required: true },
    sourceModel: { type: String, enum: ['Appointment', 'Medication'], required: true },
  },
  { timestamps: true },
)

// Compound index to prevent duplicate notifications for the same event
NotificationSchema.index({ sourceId: 1, scheduledFor: 1 }, { unique: true })

export const NotificationModel = model<INotification>('Notification', NotificationSchema)
