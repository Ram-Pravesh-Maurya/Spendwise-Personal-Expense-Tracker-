const Transaction = require('../models/Transaction');

const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES = [
  'Pocket Money',
  'Scholarship',
  'Other',
];

/**
 * @desc    Get all transactions for the logged-in user with optional filtering
 * @route   GET /api/transactions
 * @access  Private
 */
const getTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, search, sort } = req.query;

    // Filter strictly by the authenticated user's ID
    const query = { userId: req.user._id };

    if (type && ['income', 'expense'].includes(type.toLowerCase())) {
      query.type = type.toLowerCase();
    }

    if (category && category !== 'all') {
      query.category = category;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (search && search.trim() !== '') {
      query.title = { $regex: search.trim(), $options: 'i' };
    }

    let sortOption = { date: -1, createdAt: -1 };
    if (sort === 'oldest') {
      sortOption = { date: 1, createdAt: 1 };
    }

    const transactions = await Transaction.find(query).sort(sortOption);

    return res.status(200).json({
      success: true,
      count: transactions.length,
      data: transactions,
    });
  } catch (error) {
    console.error('Get Transactions Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving transactions',
    });
  }
};

/**
 * @desc    Get single transaction by ID
 * @route   GET /api/transactions/:id
 * @access  Private
 */
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: transaction,
    });
  } catch (error) {
    console.error('Get Transaction By ID Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error retrieving transaction details',
    });
  }
};

/**
 * @desc    Create a new transaction (Income or Expense)
 * @route   POST /api/transactions
 * @access  Private
 */
const createTransaction = async (req, res) => {
  try {
    const { title, amount, type, category, date, description } = req.body;

    // 1. Basic validation
    if (!title || amount === undefined || !type || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, amount, type, and category',
      });
    }

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be a positive number greater than zero',
      });
    }

    const normalizedType = type.toLowerCase();
    if (!['income', 'expense'].includes(normalizedType)) {
      return res.status(400).json({
        success: false,
        message: 'Type must be either "income" or "expense"',
      });
    }

    // 2. Validate category against allowed list for the given type
    const allowedCategories = normalizedType === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        success: false,
        message: `Invalid category for ${normalizedType}. Allowed: ${allowedCategories.join(', ')}`,
      });
    }

    // 3. Create transaction linked to the logged-in user
    const transaction = await Transaction.create({
      userId: req.user._id,
      title: title.trim(),
      amount: parsedAmount,
      type: normalizedType,
      category,
      date: date ? new Date(date) : new Date(),
      description: description ? description.trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: `${normalizedType === 'expense' ? 'Expense' : 'Income'} added successfully`,
      data: transaction,
    });
  } catch (error) {
    console.error('Create Transaction Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error creating transaction',
    });
  }
};

/**
 * @desc    Update an existing transaction
 * @route   PUT /api/transactions/:id
 * @access  Private
 */
const updateTransaction = async (req, res) => {
  try {
    const { title, amount, category, date, description, type } = req.body;

    // Find transaction and verify ownership
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found or unauthorized to update',
      });
    }

    // Update fields if provided
    if (title) transaction.title = title.trim();

    if (amount !== undefined) {
      const parsedAmount = parseFloat(amount);
      if (isNaN(parsedAmount) || parsedAmount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be a positive number greater than zero',
        });
      }
      transaction.amount = parsedAmount;
    }

    if (type && ['income', 'expense'].includes(type.toLowerCase())) {
      transaction.type = type.toLowerCase();
    }

    if (category) {
      const allowedCategories = transaction.type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
      if (!allowedCategories.includes(category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category for ${transaction.type}. Allowed: ${allowedCategories.join(', ')}`,
        });
      }
      transaction.category = category;
    }

    if (date) transaction.date = new Date(date);
    if (description !== undefined) transaction.description = description.trim();

    const updatedTransaction = await transaction.save();

    return res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: updatedTransaction,
    });
  } catch (error) {
    console.error('Update Transaction Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error updating transaction',
    });
  }
};

/**
 * @desc    Delete a transaction
 * @route   DELETE /api/transactions/:id
 * @access  Private
 */
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found or unauthorized to delete',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
      data: { id: req.params.id },
    });
  } catch (error) {
    console.error('Delete Transaction Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error deleting transaction',
    });
  }
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
};
