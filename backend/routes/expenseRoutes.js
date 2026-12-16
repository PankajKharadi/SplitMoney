const express = require('express');
const router = express.Router();
const { protectUser } = require('../middleware/authMiddleware');
const {
  createExpense,
  getGroupExpenses,
  recordSettlement,
  getBalanceSummary
} = require('../controllers/expenseController');

router.use(protectUser);

router.post('/expenses', createExpense);
router.get('/expenses/group/:groupId', getGroupExpenses);
router.post('/expenses/settle', recordSettlement);
router.get('/expenses/balance-summary', getBalanceSummary);

module.exports = router;