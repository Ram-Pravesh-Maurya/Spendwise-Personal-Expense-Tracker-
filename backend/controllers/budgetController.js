const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

/**
 * @desc    Get monthly budget details, actual expenses, remaining balance, and warning status
 * @route   GET /api/budget
 * @access  Private
 */
const getMonthlyBudget = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const month = parseInt(req.query.month) || now.getMonth() + 1; // 1-12
    const year = parseInt(req.query.year) || now.getFullYear();

    // 1. Fetch budget record for this user, month, and year
    let budget = await Budget.findOne({ userId, month, year });
    const monthlyLimit = budget ? budget.monthlyLimit : 0;

    // 2. Compute date range for the specified month
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);

    // 3. Find all expenses for the user in this month
    const monthlyExpenses = await Transaction.find({
      userId,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate },
    });

    const totalMonthlyExpenses = monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const remainingBudget = monthlyLimit - totalMonthlyExpenses;
    const isExceeded = monthlyLimit > 0 && totalMonthlyExpenses > monthlyLimit;
    const percentage = monthlyLimit > 0 ? Math.round((totalMonthlyExpenses / monthlyLimit) * 100) : 0;

    // 4. Category-wise expense breakdown for the month
    const categoryTotals = {};
    monthlyExpenses.forEach((item) => {
      categoryTotals[item.category] = (categoryTotals[item.category] || 0) + item.amount;
    });

    return res.status(200).json({
      success: true,
      data: {
        month,
        year,
        monthlyLimit: parseFloat(monthlyLimit.toFixed(2)),
        totalMonthlyExpenses: parseFloat(totalMonthlyExpenses.toFixed(2)),
        remainingBudget: parseFloat(remainingBudget.toFixed(2)),
        isExceeded,
        percentage,
        categoryTotals,
        isConfigured: Boolean(budget),
      },
    });
  } catch (error) {
    console.error('Get Monthly Budget Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving budget details',
    });
  }
};

/**
 * @desc    Set or update monthly budget limit
 * @route   POST /api/budget
 * @access  Private
 */
const setOrUpdateBudget = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();

    const { month = now.getMonth() + 1, year = now.getFullYear(), monthlyLimit } = req.body;

    if (monthlyLimit === undefined || monthlyLimit === null) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a monthly budget limit',
      });
    }

    const parsedLimit = parseFloat(monthlyLimit);
    if (isNaN(parsedLimit) || parsedLimit < 0) {
      return res.status(400).json({
        success: false,
        message: 'Monthly limit must be a valid positive number or zero',
      });
    }

    const parsedMonth = parseInt(month);
    const parsedYear = parseInt(year);

    if (parsedMonth < 1 || parsedMonth > 12) {
      return res.status(400).json({
        success: false,
        message: 'Month must be between 1 and 12',
      });
    }

    // Upsert budget record
    const updatedBudget = await Budget.findOneAndUpdate(
      { userId, month: parsedMonth, year: parsedYear },
      { monthlyLimit: parsedLimit },
      { new: true, upsert: true, runValidators: true }
    );

    // Compute actual expenses for response
    const startDate = new Date(parsedYear, parsedMonth - 1, 1);
    const endDate = new Date(parsedYear, parsedMonth, 0, 23, 59, 59, 999);

    const monthlyExpenses = await Transaction.find({
      userId,
      type: 'expense',
      date: { $gte: startDate, $lte: endDate },
    });

    const totalMonthlyExpenses = monthlyExpenses.reduce((acc, curr) => acc + curr.amount, 0);
    const remainingBudget = parsedLimit - totalMonthlyExpenses;
    const isExceeded = parsedLimit > 0 && totalMonthlyExpenses > parsedLimit;
    const percentage = parsedLimit > 0 ? Math.round((totalMonthlyExpenses / parsedLimit) * 100) : 0;

    return res.status(200).json({
      success: true,
      message: 'Monthly budget saved successfully',
      data: {
        month: parsedMonth,
        year: parsedYear,
        monthlyLimit: parseFloat(parsedLimit.toFixed(2)),
        totalMonthlyExpenses: parseFloat(totalMonthlyExpenses.toFixed(2)),
        remainingBudget: parseFloat(remainingBudget.toFixed(2)),
        isExceeded,
        percentage,
        isConfigured: true,
      },
    });
  } catch (error) {
    console.error('Set Budget Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error setting monthly budget',
    });
  }
};

module.exports = {
  getMonthlyBudget,
  setOrUpdateBudget,
};
