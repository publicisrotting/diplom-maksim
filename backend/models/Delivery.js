const mongoose = require('mongoose');

const DeliverySchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    senderAddress: {
      address: { type: String, required: true },
      lat: { type: Number },
      lng: { type: Number },
      details: { type: String } // Apartment, floor, etc.
    },
    recipientAddress: {
      address: { type: String, required: true },
      lat: { type: Number },
      lng: { type: Number },
      details: { type: String }
    },
    recipientInfo: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String }
    },
    packageDetails: {
      weight: { type: Number, required: true }, // in kg
      category: { type: String, required: true }, // documents, food, electronics, etc.
      description: { type: String },
      dimensions: { type: String }, // e.g. "Small", "Medium", "Large"
      isFragile: { type: Boolean, default: false }
    },
    deliveryType: {
      type: String,
      enum: ['standard', 'express', 'scheduled'],
      default: 'standard'
    },
    droneType: {
      type: String,
      enum: ['standard', 'cargo', 'speed'],
      default: 'standard'
    },
    scheduledTime: {
      type: Date
    },
    status: {
      type: String,
      enum: ['pending', 'finding_drone', 'pickup', 'in_transit', 'delivered', 'cancelled'],
      default: 'pending'
    },
    price: {
      type: Number,
      required: true
    },
    trackingNumber: {
      type: String,
      unique: true
    },
    estimatedDuration: {
      type: String // e.g. "15 min"
    },
    distance: {
      type: Number // in km
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    feedback: {
      type: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Delivery', DeliverySchema);
