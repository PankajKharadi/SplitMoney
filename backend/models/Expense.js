const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    groupId: { type: mongoose.Schema.Types.ObjectId, ref: 'Group', required: true },
    paidBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 1 },
    expenseDate: { type: Date, default: Date.now },
    splitType: {
      type: String,
      enum: ['EQUAL', 'UNEQUAL', 'PERCENTAGE'],
      default: 'EQUAL'
    },
    description: { type: String, default: '' },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Expense', expenseSchema);