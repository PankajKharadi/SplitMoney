const mongoose = require('mongoose');

const expenseParticipantSchema = new mongoose.Schema(
  {
    expenseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Expense', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    friendId: { type: mongoose.Schema.Types.ObjectId, ref: 'Friends', default: null },
    shareAmount: { type: Number, required: true, min: 0 },
    paymentStatus: { type: String, enum: ['Paid', 'Pending'], default: 'Pending' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExpenseParticipant', expenseParticipantSchema);