const mongoose = require('mongoose');

const settlementSchema = new mongoose.Schema(
  {
    payerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group' },
    amount: { type: Number, required: true, min: 1 },
    paymentMethod: {
      type: String,
      enum: ['CASH', 'UPI', 'QR'],
      default: 'UPI'
    },
    status: { type: Boolean, default: true }, // true = completed, false = pending
    paymentDate: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settlement', settlementSchema);