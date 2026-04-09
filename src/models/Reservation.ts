import mongoose, { Schema, Document, Types } from 'mongoose';

export enum ReservationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

export interface IPaymentProof {
  secure_url: string;
  public_id: string;
}

export interface IReservation extends Document {
  client: Types.ObjectId;
  business: Types.ObjectId;
  field: Types.ObjectId;
  reservationDate: Date;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: ReservationStatus;
  reservationCode: number;
  paymentProof: IPaymentProof;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const paymentProofSchema = new Schema<IPaymentProof>(
  {
    secure_url: {
      type: String,
      required: true,
    },
    public_id: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const reservationSchema = new Schema<IReservation>(
  {
    client: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    business: {
      type: Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    field: {
      type: Schema.Types.ObjectId,
      ref: 'Field',
      required: true,
    },
    reservationDate: {
      type: Date,
      required: true,
    },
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
    status: {
      type: String,
      enum: Object.values(ReservationStatus),
      default: ReservationStatus.PENDING,
    },
    reservationCode: {
      type: Number,
      required: true,
      unique: true,
    },
    paymentProof: {
      type: paymentProofSchema,
      required: true,
    },
    notes: String,
  },
  {
    timestamps: true,
  },
);

export const Reservation = mongoose.model<IReservation>(
  'Reservation',
  reservationSchema,
);
