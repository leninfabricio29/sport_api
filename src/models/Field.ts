import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IField extends Document {
  business: Types.ObjectId;
  name: string;
  description: string;
  type: string; // e.g., 'soccer', 'futsal', 'tennis'
  capacity: number;
  pricePerHour: number;
  createdAt: Date;
  updatedAt: Date;
}

const fieldSchema = new Schema<IField>(
  {
    business: {
      type: Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Field name is required'],
      trim: true,
    },
    description: {
      type: String,
    },
    type: {
      type: String,
      required: true,
      enum: ['soccer', 'futsal', 'tennis', 'basketball', 'volleyball'],
    },
    capacity: {
      type: Number,
      required: true,
      min: 1,
    },
    pricePerHour: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const Field = mongoose.model<IField>('Field', fieldSchema);
