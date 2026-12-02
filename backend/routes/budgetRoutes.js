const express = require('express');
const router = express.Router();
const {
  getMonthlyBudget,
  setOrUpdateBudget,
} = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

// All budget endpoints require authentication
router.use(protect);

router.route('/')
  .get(getMonthlyBudget)
  .post(setOrUpdateBudget);

module.exports = router;
