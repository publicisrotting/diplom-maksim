const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: false,
  },
  name: {
    type: String,
    required: false,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  phone: {
    type: String,
    required: false,
  },
  password: {
    type: String,
    required: false,
  },
  passwordHash: {
    type: String,
    required: false,
  },
  profilePicture: {
    type: String,
    default: "",
  },
  ordersCount: {
    type: Number,
    default: 0,
  },
  totalSpent: {
    type: Number,
    default: 0,
  },
  rating: {
    type: Number,
    default: 0,
  },
  role: {
    type: String,
    enum: ['user', 'admin', 'owner'],
    default: 'user'
  },
  resetPasswordOtp: {
    type: String,
    default: null,
  },
  resetPasswordExpires: {
    type: Date,
    default: null,
  },
  addresses: [{
    label: { type: String, required: true }, // e.g., 'Дім', 'Робота'
    address: { type: String, required: true },
    lat: { type: Number },
    lng: { type: Number },
    details: { type: String }, // e.g., 'під'їзд 1, поверх 5'
    isDefault: { type: Boolean, default: false },
  }],
  paymentMethods: [{
    type: { type: String, default: 'visa' }, // visa, mastercard, amex
    last4: { type: String, required: true },
    expiry: { type: String, required: true },
    holderName: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  }],
  notificationPreferences: {
    orderUpdates: { type: Boolean, default: true },
    payment: { type: Boolean, default: true },
    promotions: { type: Boolean, default: false },
    instant: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
  },
  securitySettings: {
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorSecret: { type: String },
    biometricEnabled: { type: Boolean, default: false },
    loginHistory: [{
      device: String,
      location: String,
      date: { type: Date, default: Date.now },
      ip: String
    }]
  },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
