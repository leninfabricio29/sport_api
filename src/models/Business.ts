import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IImage {
  secure_url: string;
  public_id: string;
}

export interface ILocation {
  latitude: number;
  longitude: number;
  address: string;
}

export interface IBusiness extends Document {
  name: string;
  description: string;
  owner: Types.ObjectId;
  location: ILocation;
  images: IImage[];
  phone: string;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const imageSchema = new Schema<IImage>(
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

const locationSchema = new Schema<ILocation>(
  {
    latitude: {
      type: Number,
      required: true,
    },
    longitude: {
      type: Number,
      required: true,
    },
    address: {
      type: String,
      required: true,
    },
  },
  { _id: false },
);

const businessSchema = new Schema<IBusiness>(
  {
    name: {
      type: String,
      required: [true, 'Business name is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Business description is required'],
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    location: {
      type: locationSchema,
      required: true,
    },
    images: {
      type: [imageSchema],
      validate: {
        validator: function (v: IImage[]) {
          return v.length <= 3;
        },
        message: 'Business can have a maximum of 3 images',
      },
    },
    phone: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      match: [/.+@.+\..+/, 'Please provide a valid email'],
    },
  },
  {
    timestamps: true,
  },
);

export const Business = mongoose.model<IBusiness>(
  'Business',
  businessSchema,
);
