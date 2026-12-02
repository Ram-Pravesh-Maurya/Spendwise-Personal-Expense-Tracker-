/**
 * Formats a numeric amount to Indian Rupee (INR) currency format.
 * Example:
 * 500 -> ₹500.00
 * 1000 -> ₹1,000.00
 * 25000 -> ₹25,000.00
 */
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount || 0);
};

export default formatCurrency;
