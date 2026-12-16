const User = require('../models/User');
const Group = require('../models/Group');
const GroupMember = require('../models/GroupMember');
const Expense = require('../models/Expense');
const ExpenseParticipant = require('../models/ExpenseParticipant');
const Settlement = require('../models/Settlement');
const Complaint = require('../models/Complaint');
const Feedback = require('../models/Feedback');

// @desc    Admin Dashboard Summary Counts
// @route   GET /api/admin/overview
const getAdminOverview = async (req, res) => {
  try {
    const [totalUsers, totalGroups, activeExpenses, pendingComplaints, settlements] =
      await Promise.all([
        User.countDocuments(),
        Group.countDocuments(),
        Expense.find({ isDeleted: false }),
        Complaint.countDocuments({ status: 'Pending' }),
        Settlement.find({ status: true })
      ]);

    const totalExpenseAmount = activeExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalSettledAmount = settlements.reduce((sum, s) => sum + s.amount, 0);

    res.json({
      totalUsers,
      totalGroups,
      totalExpensesCount: activeExpenses.length,
      totalExpenseAmount,
      totalSettledAmount,
      pendingComplaints
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Block or Unblock user
// @route   PATCH /api/admin/users/:id/block
const toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isBlocked = !user.isBlocked;
    await user.save();

    res.json({
      message: user.isBlocked ? 'User blocked successfully' : 'User unblocked successfully',
      user
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all groups
// @route   GET /api/admin/groups
const getAllGroups = async (req, res) => {
  try {
    const groups = await Group.find()
      .populate('userId', 'fullName phoneNumber')
      .sort({ createdAt: -1 });
    res.json({ groups });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit group by Admin
// @route   PUT /api/admin/groups/:id
const adminUpdateGroup = async (req, res) => {
  try {
    const { groupName } = req.body;
    const group = await Group.findByIdAndUpdate(
      req.params.id,
      { groupName },
      { new: true, runValidators: true }
    );
    if (!group) return res.status(404).json({ message: 'Group not found' });

    res.json({ message: 'Group updated by Admin', group });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete group and related members by Admin
// @route   DELETE /api/admin/groups/:id
const adminDeleteGroup = async (req, res) => {
  try {
    const group = await Group.findByIdAndDelete(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    await GroupMember.deleteMany({ groupId: req.params.id });
    res.json({ message: 'Group deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all expenses (including soft-deleted for restore)
// @route   GET /api/admin/expenses
const getAllExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate('groupId', 'groupName')
      .populate('paidBy', 'fullName phoneNumber')
      .sort({ expenseDate: -1 });
    res.json({ expenses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Edit expense by Admin
// @route   PUT /api/admin/expenses/:id
const adminUpdateExpense = async (req, res) => {
  try {
    const { title, amount, description, splitType } = req.body;
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { title, amount, description, splitType },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    res.json({ message: 'Expense updated successfully', expense });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Restore soft-deleted expense
// @route   PATCH /api/admin/expenses/:id/restore
const restoreExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      { isDeleted: false },
      { new: true }
    );
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    res.json({ message: 'Expense restored successfully', expense });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete expense (soft delete or permanent delete with ?hard=true)
// @route   DELETE /api/admin/expenses/:id
const adminDeleteExpense = async (req, res) => {
  try {
    const { hard } = req.query;
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: 'Expense not found' });

    if (hard === 'true') {
      await ExpenseParticipant.deleteMany({ expenseId: expense._id });
      await expense.deleteOne();
      return res.json({ message: 'Expense permanently deleted' });
    }

    expense.isDeleted = true;
    await expense.save();
    res.json({ message: 'Expense moved to deleted (can be restored)', expense });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get & update settlements
// @route   GET /api/admin/settlements
const getAllSettlements = async (req, res) => {
  try {
    const settlements = await Settlement.find()
      .populate('payerId', 'fullName phoneNumber')
      .populate('receiverId', 'fullName phoneNumber')
      .populate('groupId', 'groupName')
      .sort({ paymentDate: -1 });
    res.json({ settlements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/admin/settlements/:id
const adminUpdateSettlement = async (req, res) => {
  try {
    const { amount, paymentMethod, status } = req.body;
    const settlement = await Settlement.findByIdAndUpdate(
      req.params.id,
      { amount, paymentMethod, status },
      { new: true }
    );
    if (!settlement) return res.status(404).json({ message: 'Settlement not found' });

    res.json({ message: 'Settlement updated', settlement });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   DELETE /api/admin/settlements/:id
const adminDeleteSettlement = async (req, res) => {
  try {
    const settlement = await Settlement.findByIdAndDelete(req.params.id);
    if (!settlement) return res.status(404).json({ message: 'Settlement not found' });

    res.json({ message: 'Settlement deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get complaints & update complaint status
// @route   GET /api/admin/complaints
const getAllComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate('userId', 'fullName phoneNumber')
      .sort({ submitDate: -1 });
    res.json({ complaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PATCH /api/admin/complaints/:id
const updateComplaintStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Resolved'].includes(status)) {
      return res.status(400).json({ message: 'Status must be Pending or Resolved' });
    }

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    res.json({ message: 'Complaint status updated', complaint });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all user feedback
// @route   GET /api/admin/feedback
const getAllFeedback = async (req, res) => {
  try {
    const feedbackList = await Feedback.find()
      .populate('userId', 'fullName phoneNumber')
      .sort({ submitDate: -1 });
    res.json({ feedback: feedbackList });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate filtered report by type and date range
// @route   GET /api/admin/reports?type=expenses&fromDate=2026-01-01&toDate=2026-12-31
const generateReport = async (req, res) => {
  try {
    const { type = 'expenses', fromDate, toDate } = req.query;
    const dateFilter = {};

    if (fromDate || toDate) {
      dateFilter.$gte = fromDate ? new Date(fromDate) : new Date('1970-01-01');
      const end = toDate ? new Date(toDate) : new Date();
      end.setHours(23, 59, 59, 999);
      dateFilter.$lte = end;
    }

    if (type === 'users') {
      const query = Object.keys(dateFilter).length ? { createdAt: dateFilter } : {};
      const data = await User.find(query).select('-password').sort({ createdAt: -1 });
      return res.json({ reportType: 'users', count: data.length, data });
    }

    if (type === 'settlements') {
      const query = Object.keys(dateFilter).length ? { paymentDate: dateFilter } : {};
      const data = await Settlement.find(query)
        .populate('payerId', 'fullName phoneNumber')
        .populate('receiverId', 'fullName phoneNumber')
        .sort({ paymentDate: -1 });
      return res.json({ reportType: 'settlements', count: data.length, data });
    }

    // Default: expenses
    const query = Object.keys(dateFilter).length ? { expenseDate: dateFilter } : {};
    const data = await Expense.find(query)
      .populate('groupId', 'groupName')
      .populate('paidBy', 'fullName phoneNumber')
      .sort({ expenseDate: -1 });

    res.json({ reportType: 'expenses', count: data.length, data });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAdminOverview,
  getAllUsers,
  toggleBlockUser,
  deleteUser,
  getAllGroups,
  adminUpdateGroup,
  adminDeleteGroup,
  getAllExpenses,
  adminUpdateExpense,
  restoreExpense,
  adminDeleteExpense,
  getAllSettlements,
  adminUpdateSettlement,
  adminDeleteSettlement,
  getAllComplaints,
  updateComplaintStatus,
  getAllFeedback,
  generateReport
};