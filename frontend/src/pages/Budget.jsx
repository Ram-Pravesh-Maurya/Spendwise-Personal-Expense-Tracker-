import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const Budget = () => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());

  const [budgetData, setBudgetData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [limitInput, setLimitInput] = useState('');
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Fetch budget for the selected month and year
  const fetchBudget = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/budget?month=${selectedMonth}&year=${selectedYear}`);
      if (res.data.success) {
        setBudgetData(res.data.data);
        setLimitInput(res.data.data.monthlyLimit ? res.data.data.monthlyLimit.toString() : '');
      }
    } catch (err) {
      console.error('Fetch Budget Error:', err);
      showAlert('danger', err.response?.data?.message || 'Failed to load budget details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBudget();
  }, [selectedMonth, selectedYear]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert({ type: '', message: '' }), 5000);
  };

  // Set or update monthly budget
  const handleSaveBudget = async (e) => {
    e.preventDefault();
    const parsed = parseFloat(limitInput);
    if (isNaN(parsed) || parsed < 0) {
      showAlert('danger', 'Please enter a valid positive budget amount');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post('/budget', {
        month: selectedMonth,
        year: selectedYear,
        monthlyLimit: parsed,
      });

      if (res.data.success) {
        showAlert('success', 'Monthly budget updated successfully!');
        fetchBudget();
      }
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Failed to update budget');
    } finally {
      setSubmitting(false);
    }
  };

  const monthlyLimit = budgetData?.monthlyLimit || 0;
  const totalSpent = budgetData?.totalMonthlyExpenses || 0;
  const remaining = budgetData?.remainingBudget ?? (monthlyLimit - totalSpent);
  const isExceeded = budgetData?.isExceeded || false;
  const percentage = monthlyLimit > 0 ? Math.min(Math.round((totalSpent / monthlyLimit) * 100), 100) : 0;

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Monthly Budget Planning</h3>
          <p className="text-muted small mb-0">Set spending boundaries, track monthly limits, and avoid overspending</p>
        </div>

        {/* Month & Year Selectors */}
        <div className="d-flex gap-2">
          <select
            className="form-select form-select-sm"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
          >
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>
                {name}
              </option>
            ))}
          </select>
          <select
            className="form-select form-select-sm"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
          >
            {[2024, 2025, 2026, 2027].map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Alert Notifications */}
      {alert.message && (
        <div className={`alert alert-${alert.type} alert-dismissible fade show small py-2 px-3 mb-4`} role="alert">
          {alert.type === 'success' ? (
            <i className="bi bi-check-circle-fill me-2"></i>
          ) : (
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
          )}
          {alert.message}
          <button type="button" className="btn-close" onClick={() => setAlert({ type: '', message: '' })}></button>
        </div>
      )}

      {/* Budget Exceeded Warning Banner */}
      {isExceeded && (
        <div className="alert alert-danger d-flex align-items-center gap-3 p-3 rounded-3 mb-4 shadow-sm" role="alert">
          <i className="bi bi-exclamation-octagon-fill fs-3 text-danger"></i>
          <div>
            <h6 className="fw-bold mb-1">Budget Limit Exceeded!</h6>
            <div className="small">
              You have exceeded your {MONTH_NAMES[selectedMonth - 1]} {selectedYear} budget by{' '}
              <strong>{formatCurrency(Math.abs(remaining))}</strong>. Total spent is {formatCurrency(totalSpent)} against a limit of {formatCurrency(monthlyLimit)}.
            </div>
          </div>
        </div>
      )}

      {/* Main Budget Summary Card */}
      <div className="custom-card p-4 mb-4">
        {loading ? (
          <div className="text-center py-4 text-muted">
            <div className="spinner-border spinner-border-sm text-primary me-2"></div>
            Loading monthly budget metrics...
          </div>
        ) : (
          <>
            <div className="row g-4 align-items-center">
              {/* Monthly Limit */}
              <div className="col-12 col-md-4 border-end-md">
                <span className="text-muted small fw-semibold text-uppercase">
                  {MONTH_NAMES[selectedMonth - 1]} Budget Limit
                </span>
                <div className="fs-3 fw-bold text-dark mt-1">
                  {formatCurrency(monthlyLimit)}
                </div>
                <div className="small text-muted mt-1">
                  {monthlyLimit > 0 ? 'Monthly spending target set' : 'No budget set for this month'}
                </div>
              </div>

              {/* Total Expenses this Month */}
              <div className="col-12 col-md-4 border-end-md">
                <span className="text-muted small fw-semibold text-uppercase">Total Spent</span>
                <div className={`fs-3 fw-bold mt-1 ${isExceeded ? 'text-danger' : 'text-primary'}`}>
                  {formatCurrency(totalSpent)}
                </div>
                <div className="small text-muted mt-1">
                  {monthlyLimit > 0 ? `${percentage}% of limit used` : 'Recorded expenses in this month'}
                </div>
              </div>

              {/* Remaining Budget */}
              <div className="col-12 col-md-4">
                <span className="text-muted small fw-semibold text-uppercase">Remaining Budget</span>
                <div className={`fs-3 fw-bold mt-1 ${remaining < 0 ? 'text-danger' : 'text-success'}`}>
                  {formatCurrency(remaining)}
                </div>
                <div className="small mt-1">
                  {remaining >= 0 ? (
                    <span className="text-success">
                      <i className="bi bi-check-circle me-1"></i> Under monthly budget
                    </span>
                  ) : (
                    <span className="text-danger">
                      <i className="bi bi-x-circle me-1"></i> Over budget by {formatCurrency(Math.abs(remaining))}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Global Progress Bar */}
            {monthlyLimit > 0 && (
              <div className="mt-4 pt-2 border-top">
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span>Usage Progress</span>
                  <span className={isExceeded ? 'text-danger fw-bold' : 'text-dark'}>
                    {percentage}% Spent
                  </span>
                </div>
                <div className="progress" style={{ height: '10px', borderRadius: '5px' }}>
                  <div
                    className="progress-bar"
                    role="progressbar"
                    style={{
                      width: `${Math.min(percentage, 100)}%`,
                      backgroundColor: isExceeded ? '#ef4444' : percentage >= 80 ? '#f59e0b' : '#2563eb',
                    }}
                    aria-valuenow={percentage}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  ></div>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <div className="row g-4">
        {/* Set / Update Budget Card */}
        <div className="col-12 col-lg-5">
          <div className="custom-card p-4 h-100">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="summary-icon balance" style={{ width: '38px', height: '38px', fontSize: '1.1rem' }}>
                <i className="bi bi-gear-fill"></i>
              </div>
              <h5 className="fw-bold mb-0">
                {monthlyLimit > 0 ? 'Update Monthly Budget' : 'Set Monthly Budget'}
              </h5>
            </div>
            <p className="text-muted small mb-3">
              Configure your spending limit for <strong>{MONTH_NAMES[selectedMonth - 1]} {selectedYear}</strong>.
            </p>

            <form onSubmit={handleSaveBudget}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Monthly Limit (₹) *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    className="form-control"
                    placeholder="e.g. 1500.00"
                    value={limitInput}
                    onChange={(e) => setLimitInput(e.target.value)}
                    required
                  />
                </div>
                <small className="text-muted">Enter a realistic limit to keep your spending controlled.</small>
              </div>

              <button
                type="submit"
                className="btn btn-gradient w-100 py-2 d-flex align-items-center justify-content-center gap-2"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status"></span>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-check2-circle"></i>
                    <span>{monthlyLimit > 0 ? 'Update Budget' : 'Save Budget Target'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Expense Category Breakdown for this Month */}
        <div className="col-12 col-lg-7">
          <div className="custom-card p-4 h-100">
            <h5 className="fw-bold mb-1">Category Spending in {MONTH_NAMES[selectedMonth - 1]}</h5>
            <p className="text-muted small mb-3">Breakdown of expenses recorded this month</p>

            {budgetData && Object.keys(budgetData.categoryTotals || {}).length > 0 ? (
              <div className="d-flex flex-column gap-3">
                {Object.entries(budgetData.categoryTotals).map(([cat, amount]) => {
                  const catPercent = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
                  return (
                    <div key={cat}>
                      <div className="d-flex justify-content-between small mb-1">
                        <span className="fw-semibold text-dark">{cat}</span>
                        <span className="text-muted">
                          {formatCurrency(amount)} ({catPercent}%)
                        </span>
                      </div>
                      <div className="progress" style={{ height: '7px', borderRadius: '4px' }}>
                        <div
                          className="progress-bar"
                          style={{
                            width: `${catPercent}%`,
                            background: 'var(--accent-gradient)',
                          }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-4 text-muted">
                <i className="bi bi-cart-x fs-2 d-block mb-2 text-secondary"></i>
                No expenses logged for {MONTH_NAMES[selectedMonth - 1]} {selectedYear} yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Budget;
