const Expense = require('../models/Expense');
const ExpenseParticipant = require('../models/ExpenseParticipant');
const GroupMember = require('../models/GroupMember');
const Settlement = require('../models/Settlement');
const History = require('../models/History');

// Helper: Calculate shares by splitType
const calculateShares = (amount, splitType, participants) => {
  const totalAmount = Number(amount);
  if (!Array.isArray(participants) || participants.length === 0) {
    throw new Error('At least one participant is required');
  }

  if (splitType === 'EQUAL') {
    const count = participants.length;
    const baseShare = Number((totalAmount / count).toFixed(2));
    let remainder = Number((totalAmount - baseShare * count).toFixed(2));

    return participants.map((p, index) => {
      // Add rounding remainder to first participant so total matches exact amount
      const extra = index === 0 ? remainder : 0;
      return {
        userId: p.userId,
        friendId: p.friendId || null,
        shareAmount: Number((baseShare + extra).toFixed(2))
      };
    });
  }

  if (splitType === 'UNEQUAL') {
    const sum = participants.reduce((acc, p) => acc + Number(p.shareAmount || 0), 0);
    if (Math.abs(sum - totalAmount) > 0.01) {
      throw new Error(`Unequal shares total (${sum}) must match expense amount (${totalAmount})`);
    }
    return participants.map((p) => ({
      userId: p.userId,
      friendId: p.friendId || null,
      shareAmount: Number(Number(p.shareAmount).toFixed(2))
    }));
  }

  if (splitType === 'PERCENTAGE') {
    const totalPercent = participants.reduce((acc, p) => acc + Number(p.percentage || 0), 0);
    if (Math.abs(totalPercent - 100) > 0.01) {
      throw new Error(`Percentages must add up to 100% (currently ${totalPercent}%)`);
    }
    return participants.map((p) => ({
      userId: p.userId,
      friendId: p.friendId || null,
      shareAmount: Number(((totalAmount * Number(p.percentage)) / 100).toFixed(2))
    }));
  }

  throw new Error('Invalid split type. Use EQUAL, UNEQUAL, or PERCENTAGE');
};

// @desc    Create expense & split among participants
// @route   POST /api/expenses
const createExpense = async (req, res) => {
  try {
    const {
      groupId,
      title,
      amount,
      expenseDate,
      splitType = 'EQUAL',
      description = '',
      participants = []
    } = req.body;

    // Verify logged-in user is an active member of the group
    const isMember = await GroupMember.findOne({
      groupId,
      userId: req.user._id,
      status: 'Active'
    });

    if (!isMember) {
      return res.status(403).json({ message: 'You are not an active member of this group' });
    }

    const computedShares = calculateShares(amount, splitType, participants);

    const expense = await Expense.create({
      groupId,
      paidBy: req.user._id,
      title,
      amount: Number(amount),
      expenseDate: expenseDate || Date.now(),
      splitType,
      description
    });

    const participantDocs = computedShares.map((item) => ({
      expenseId: expense._id,
      userId: item.userId,
      friendId: item.friendId,
      shareAmount: item.shareAmount,
      paymentStatus: String(item.userId) === String(req.user._id) ? 'Paid' : 'Pending'
    }));

    await ExpenseParticipant.insertMany(participantDocs);

    await History.create({
      userId: req.user._id,
      action: 'EXPENSE_ADDED',
      description: `Added "${title}" of ₹${Number(amount).toFixed(2)} (${splitType})`
    });

    res.status(201).json({
      message: 'Expense created and split successfully',
      expense,
      participants: participantDocs
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get expenses of a group with participants
// @route   GET /api/expenses/group/:groupId
const getGroupExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find({
      groupId: req.params.groupId,
      isDeleted: false
    })
      .populate('paidBy', 'fullName phoneNumber')
      .sort({ expenseDate: -1 });

    const expenseIds = expenses.map((e) => e._id);
    const allParticipants = await ExpenseParticipant.find({ expenseId: { $in: expenseIds } }).populate(
      'userId',
      'fullName phoneNumber'
    );

    const expensesWithShares = expenses.map((exp) => ({
      ...exp.toObject(),
      participants: allParticipants.filter((p) => String(p.expenseId) === String(exp._id))
    }));

    res.json({ expenses: expensesWithShares });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record a settlement (CASH / UPI / QR)
// @route   POST /api/expenses/settle
const recordSettlement = async (req, res) => {
  try {
    const { receiverId, groupId = null, amount, paymentMethod = 'UPI' } = req.body;

    if (!receiverId || !amount || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Receiver and valid amount are required' });
    }

    const settlement = await Settlement.create({
      payerId: req.user._id,
      receiverId,
      groupId,
      amount: Number(amount),
      paymentMethod,
      status: true
    });

    await History.create({
      userId: req.user._id,
      action: 'SETTLEMENT_DONE',
      description: `Settled ₹${Number(amount).toFixed(2)} via ${paymentMethod}`
    });

    res.status(201).json({ message: 'Settlement recorded successfully', settlement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's overall balance summary (You Owe vs You Are Owed)
// @route   GET /api/expenses/balance-summary
const getBalanceSummary = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Expenses paid by current user (excluding their own share)
    const paidExpenses = await Expense.find({ paidBy: userId, isDeleted: false });
    const paidExpenseIds = paidExpenses.map((e) => e._id);

    const othersSharesInMyExpenses = await ExpenseParticipant.find({
      expenseId: { $in: paidExpenseIds },
      userId: { $ne: userId }
    });
    const owedToMeFromExpenses = othersSharesInMyExpenses.reduce(
      (sum, p) => sum + p.shareAmount,
      0
    );

    // 2. Current user's share in expenses paid by others
    const myParticipations = await ExpenseParticipant.find({ userId });
    let iOweFromExpenses = 0;
    for (const part of myParticipations) {
      const exp = await Expense.findOne({ _id: part.expenseId, isDeleted: false });
      if (exp && String(exp.paidBy) !== String(userId)) {
        iOweFromExpenses += part.shareAmount;
      }
    }

    // 3. Settlements made & received
    const paidSettlements = await Settlement.find({ payerId: userId, status: true });
    const receivedSettlements = await Settlement.find({ receiverId: userId, status: true });

    const settledByMe = paidSettlements.reduce((sum, s) => sum + s.amount, 0);
    const settledToMe = receivedSettlements.reduce((sum, s) => sum + s.amount, 0);

    const youAreOwed = Math.max(0, Number((owedToMeFromExpenses - settledToMe).toFixed(2)));
    const youOwe = Math.max(0, Number((iOweFromExpenses - settledByMe).toFixed(2)));
    const netBalance = Number((youAreOwed - youOwe).toFixed(2));

    res.json({
      netBalance,
      youOwe,
      youAreOwed
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createExpense,
  getGroupExpenses,
  recordSettlement,
  getBalanceSummary
};