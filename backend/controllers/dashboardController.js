const Transaction = require('../models/Transaction');

/**
 * @desc    Get dashboard metrics, totals, recent transactions, and monthly chart data
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboardData = async (req, res) => {
  try {
    const userId = req.user._id;

    // 1. Fetch all user transactions to compute totals and charts
    const transactions = await Transaction.find({ userId }).sort({ date: -1, createdAt: -1 });

    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach((t) => {
      if (t.type === 'income') {
        totalIncome += t.amount;
      } else if (t.type === 'expense') {
        totalExpenses += t.amount;
      }
    });

    const availableBalance = totalIncome - totalExpenses;

    // 2. Compute 6-month monthly comparison for Recharts
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const monthlyMap = {};

    // Initialize last 6 months in order
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${d.getMonth()}`;
      monthlyMap[key] = {
        name: monthNames[d.getMonth()],
        year: d.getFullYear(),
        monthIndex: d.getMonth(),
        income: 0,
        expense: 0,
      };
    }

    // Populate actual transaction amounts
    transactions.forEach((t) => {
      const tDate = new Date(t.date);
      const key = `${tDate.getFullYear()}-${tDate.getMonth()}`;
      if (monthlyMap[key]) {
        if (t.type === 'income') {
          monthlyMap[key].income += t.amount;
        } else if (t.type === 'expense') {
          monthlyMap[key].expense += t.amount;
        }
      }
    });

    const monthlyChartData = Object.values(monthlyMap).map((m) => ({
      month: `${m.name}`,
      income: parseFloat(m.income.toFixed(2)),
      expense: parseFloat(m.expense.toFixed(2)),
    }));

    // 3. Recent 5 transactions
    const recentTransactions = transactions.slice(0, 5);

    return res.status(200).json({
      success: true,
      data: {
        summary: {
          totalIncome: parseFloat(totalIncome.toFixed(2)),
          totalExpenses: parseFloat(totalExpenses.toFixed(2)),
          availableBalance: parseFloat(availableBalance.toFixed(2)),
        },
        monthlyChartData,
        recentTransactions,
      },
    });
  } catch (error) {
    console.error('Get Dashboard Data Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving dashboard analytics',
    });
  }
};

module.exports = {
  getDashboardData,
};
