import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import API from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    summary: {
      totalIncome: 0,
      totalExpenses: 0,
      availableBalance: 0,
    },
    monthlyChartData: [],
    recentTransactions: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch live dashboard analytics from backend
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await API.get('/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (err) {
      console.error('Fetch Dashboard Error:', err);
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const { summary, monthlyChartData, recentTransactions } = dashboardData;

  return (
    <div>
      {/* Welcome Banner & Action Buttons */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Financial Overview</h3>
          <p className="text-muted small mb-0">Live summary and analytics connected to your personal account</p>
        </div>
        <div className="d-flex gap-2">
          <Link to="/income" className="btn btn-outline-gradient d-flex align-items-center gap-2">
            <i className="bi bi-plus-circle"></i>
            <span>Add Income</span>
          </Link>
          <Link to="/expenses" className="btn btn-gradient d-flex align-items-center gap-2">
            <i className="bi bi-dash-circle"></i>
            <span>Add Expense</span>
          </Link>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="alert alert-danger py-2 px-3 small rounded-3 mb-4" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          {error}
        </div>
      )}

      {/* 1. Summary Cards */}
      <div className="row g-3 mb-4">
        {/* Total Income */}
        <div className="col-12 col-md-4">
          <div className="custom-card summary-card income h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Total Income</span>
                <div className="summary-amount text-dark">
                  {formatCurrency(summary.totalIncome)}
                </div>
                <div className="d-flex align-items-center gap-1 text-success small fw-semibold mt-1">
                  <i className="bi bi-wallet2"></i>
                  <span>Total lifetime earnings</span>
                </div>
              </div>
              <div className="summary-icon income">
                <i className="bi bi-wallet-fill"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="col-12 col-md-4">
          <div className="custom-card summary-card expense h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Total Expenses</span>
                <div className="summary-amount text-dark">
                  {formatCurrency(summary.totalExpenses)}
                </div>
                <div className="d-flex align-items-center gap-1 text-danger small fw-semibold mt-1">
                  <i className="bi bi-credit-card-2-front"></i>
                  <span>Total lifetime spending</span>
                </div>
              </div>
              <div className="summary-icon expense">
                <i className="bi bi-credit-card-2-front-fill"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Available Balance */}
        <div className="col-12 col-md-4">
          <div className="custom-card summary-card balance h-100">
            <div className="d-flex justify-content-between align-items-start">
              <div>
                <span className="text-muted small fw-semibold text-uppercase">Available Balance</span>
                <div className={`summary-amount ${summary.availableBalance < 0 ? 'text-danger' : 'text-dark'}`}>
                  {formatCurrency(summary.availableBalance)}
                </div>
                <div className="d-flex align-items-center gap-1 text-primary small fw-semibold mt-1">
                  <i className="bi bi-calculator"></i>
                  <span>Income − Expenses</span>
                </div>
              </div>
              <div className="summary-icon balance">
                <i className="bi bi-piggy-bank-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Monthly Income vs Expense Bar Chart using Recharts */}
      <div className="custom-card p-4 mb-4">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center mb-3">
          <div>
            <h5 className="fw-bold mb-1">Monthly Income vs Expenses</h5>
            <p className="text-muted small mb-0">6-Month comparison of your cash inflows and outflows</p>
          </div>
          <span className="badge bg-light text-secondary border px-3 py-2 mt-2 mt-sm-0">
            <i className="bi bi-bar-chart-line-fill me-1 text-primary"></i> Recharts Analytics
          </span>
        </div>

        {loading ? (
          <div className="text-center py-5 text-muted">
            <div className="spinner-border spinner-border-sm text-primary me-2"></div>
            Loading chart analytics...
          </div>
        ) : (
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyChartData}
                margin={{ top: 20, right: 30, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 13 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 13 }} tickFormatter={(val) => `₹${Number(val).toLocaleString('en-IN')}`} />
                <Tooltip
                  formatter={(value) => [formatCurrency(value), undefined]}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                  }}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  wrapperStyle={{ paddingBottom: '10px' }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                  barSize={24}
                />
                <Bar
                  dataKey="expense"
                  name="Expenses"
                  fill="#7c3aed"
                  radius={[6, 6, 0, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 3. Recent Transactions Table */}
      <div className="custom-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-1">Recent Transactions</h5>
            <p className="text-muted small mb-0">Your latest 5 financial activities</p>
          </div>
          <Link to="/transactions" className="btn btn-sm btn-outline-primary fw-semibold">
            View All <i className="bi bi-arrow-right ms-1"></i>
          </Link>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th className="text-end">Amount</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading recent transactions...
                  </td>
                </tr>
              ) : recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-4 text-muted">
                    No transactions found yet.{' '}
                    <Link to="/expenses" className="text-primary fw-semibold">
                      Add an expense
                    </Link>{' '}
                    or{' '}
                    <Link to="/income" className="text-primary fw-semibold">
                      add income
                    </Link>{' '}
                    to get started!
                  </td>
                </tr>
              ) : (
                recentTransactions.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <div
                          className="rounded-3 d-flex align-items-center justify-content-center"
                          style={{
                            width: '38px',
                            height: '38px',
                            backgroundColor: t.type === 'income' ? '#ecfdf5' : '#fef2f2',
                            color: t.type === 'income' ? '#10b981' : '#ef4444',
                          }}
                        >
                          <i className={`bi ${t.type === 'income' ? 'bi-arrow-down-left' : 'bi-arrow-up-right'}`}></i>
                        </div>
                        <div>
                          <div className="fw-semibold text-dark">{t.title}</div>
                          {t.description && (
                            <small className="text-muted d-block text-truncate" style={{ maxWidth: '180px' }}>
                              {t.description}
                            </small>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge-category">{t.category}</span>
                    </td>
                    <td className="text-muted">{new Date(t.date).toLocaleDateString()}</td>
                    <td>
                      <span className={t.type === 'income' ? 'badge-income' : 'badge-expense'}>
                        {t.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>
                    <td className="text-end">
                      <span
                        className="fw-bold"
                        style={{ color: t.type === 'income' ? '#10b981' : '#ef4444' }}
                      >
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
