const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/adminController');

router.use(protectAdmin);

router.get('/overview', getAdminOverview);

// Users
router.get('/users', getAllUsers);
router.patch('/users/:id/block', toggleBlockUser);
router.delete('/users/:id', deleteUser);

// Groups
router.get('/groups', getAllGroups);
router.put('/groups/:id', adminUpdateGroup);
router.delete('/groups/:id', adminDeleteGroup);

// Expenses
router.get('/expenses', getAllExpenses);
router.put('/expenses/:id', adminUpdateExpense);
router.patch('/expenses/:id/restore', restoreExpense);
router.delete('/expenses/:id', adminDeleteExpense);

// Settlements
router.get('/settlements', getAllSettlements);
router.put('/settlements/:id', adminUpdateSettlement);
router.delete('/settlements/:id', adminDeleteSettlement);

// Complaints, Feedback & Reports
router.get('/complaints', getAllComplaints);
router.patch('/complaints/:id', updateComplaintStatus);
router.get('/feedback', getAllFeedback);
router.get('/reports', generateReport);

module.exports = router;