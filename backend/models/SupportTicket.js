const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  sender: {
    type: String,
    enum: ['user', 'admin', 'ai'],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const SupportTicketSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  subject: {
    type: String,
    default: 'General Support',
  },
  status: {
    type: String,
    enum: ['open', 'closed', 'in_progress'],
    default: 'open',
  },
  messages: [MessageSchema],
}, { timestamps: true });

module.exports = mongoose.model('SupportTicket', SupportTicketSchema);
