import mongoose, { Schema, Document, Types } from 'mongoose';

export interface ITimeSlot {
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  available: boolean;
}

export interface ISchedule extends Document {
  field: Types.ObjectId;
  dayOfWeek: number; // 0-6, Monday-Sunday
  timeSlots: ITimeSlot[];
  createdAt: Date;
  updatedAt: Date;
}

const timeSlotSchema = new Schema<ITimeSlot>(
  {
    startTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format HH:mm'],
    },
    endTime: {
      type: String,
      required: true,
      match: [/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format HH:mm'],
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false },
);

const scheduleSchema = new Schema<ISchedule>(
  {
    field: {
      type: Schema.Types.ObjectId,
      ref: 'Field',
      required: true,
    },
    dayOfWeek: {
      type: Number,
      required: true,
      min: 0,
      max: 6,
    },
    timeSlots: {
      type: [timeSlotSchema],
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Schedule = mongoose.model<ISchedule>(
  'Schedule',
  scheduleSchema,
);
