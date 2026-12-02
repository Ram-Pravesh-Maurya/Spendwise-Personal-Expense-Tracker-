const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Budget must belong to a user'],
      index: true,
    },
    month: {
      type: Number,
      required: [true, 'Please provide the budget month (1-12)'],
      min: [1, 'Month must be between 1 and 12'],
      max: [12, 'Month must be between 1 and 12'],
    },
    year: {
      type: Number,
      required: [true, 'Please provide the budget year'],
      min: [2000, 'Year must be 2000 or later'],
    },
    monthlyLimit: {
      type: Number,
      required: [true, 'Please specify the monthly budget limit'],
      min: [0, 'Monthly budget limit cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure a user can only have one budget per month/year
budgetSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

const Budget = mongoose.model('Budget', budgetSchema);

module.exports = Budget;
