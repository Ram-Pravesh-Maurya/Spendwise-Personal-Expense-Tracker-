import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const ALL_CATEGORIES = [
  'Food',
  'Travel',
  'Education',
  'Shopping',
  'Entertainment',
  'Pocket Money',
  'Scholarship',
  'Other',
];

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest'
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Delete Confirmation State
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Fetch transactions from backend
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();

      if (selectedType !== 'all') params.append('type', selectedType);
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (searchTerm.trim()) params.append('search', searchTerm.trim());
      params.append('sort', sortBy);

      const res = await API.get(`/transactions?${params.toString()}`);
      if (res.data.success) {
        setTransactions(res.data.data);
      }
    } catch (err) {
      console.error('Fetch Transactions Error:', err);
      showAlert('danger', err.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [selectedType, selectedCategory, sortBy]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTransactions();
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert({ type: '', message: '' }), 5000);
  };

  // Confirm and delete transaction
  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    try {
      const res = await API.delete(`/transactions/${deleteTargetId}`);
      if (res.data.success) {
        showAlert('success', 'Transaction deleted successfully');
        setTransactions(transactions.filter((t) => t._id !== deleteTargetId));
        setDeleteTargetId(null);
      }
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Error deleting transaction');
      setDeleteTargetId(null);
    }
  };

  // Export CSV
  const handleExportCSV = () => {
    if (transactions.length === 0) {
      showAlert('info', 'No transactions to export');
      return;
    }

    const headers = ['Title,Amount,Type,Category,Date,Description\n'];
    const rows = transactions.map((t) =>
      `"${t.title.replace(/"/g, '""')}",${t.amount},${t.type},"${t.category}",${new Date(t.date).toISOString().split('T')[0]},"${(t.description || '').replace(/"/g, '""')}"`
    );

    const blob = new Blob([headers.concat(rows.join('\n'))], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `spendwise_transactions_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Transaction History</h3>
          <p className="text-muted small mb-0">Search, filter, sort, and manage all your income and expense records</p>
        </div>
        <div className="d-flex gap-2">
          <button
            className="btn btn-outline-gradient d-flex align-items-center gap-2"
            onClick={handleExportCSV}
          >
            <i className="bi bi-download"></i>
            <span>Export CSV</span>
          </button>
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

      {/* Filter, Search, and Sort Controls Card */}
      <div className="custom-card p-4 mb-4">
        <div className="row g-3">
          {/* 1. Search by title */}
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold text-secondary">Search by Title</label>
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0 ps-0"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* 2. Filter by Income or Expense */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Filter by Type</label>
            <select
              className="form-select"
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All (Income & Expense)</option>
              <option value="income">Income Only</option>
              <option value="expense">Expense Only</option>
            </select>
          </div>

          {/* 3. Filter by Category */}
          <div className="col-12 col-sm-6 col-md-3">
            <label className="form-label small fw-semibold text-secondary">Filter by Category</label>
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* 4. Sort by Newest / Oldest */}
          <div className="col-12 col-sm-6 col-md-2">
            <label className="form-label small fw-semibold text-secondary">Sort by Date</label>
            <select
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Complete Transactions Table Card */}
      <div className="custom-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold mb-0">All Transactions</h5>
            <small className="text-muted">
              Showing {transactions.length} record{transactions.length === 1 ? '' : 's'}
            </small>
          </div>
        </div>

        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Title</th>
                <th className="text-end">Amount</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th className="text-end">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                    Loading transactions...
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-5 text-muted">
                    <i className="bi bi-inbox fs-2 d-block mb-2 text-secondary"></i>
                    No transactions found matching your selected filters.
                  </td>
                </tr>
              ) : (
                transactions.map((t) => (
                  <tr key={t._id}>
                    {/* Title */}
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
                          <i
                            className={`bi ${t.type === 'income' ? 'bi-arrow-down-left' : 'bi-arrow-up-right'}`}
                          ></i>
                        </div>
                        <div>
                          <div className="fw-semibold text-dark">{t.title}</div>
                          {t.description && (
                            <small className="text-muted d-block text-truncate" style={{ maxWidth: '240px' }}>
                              {t.description}
                            </small>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Amount */}
                    <td className="text-end">
                      <span
                        className="fw-bold fs-6"
                        style={{ color: t.type === 'income' ? '#10b981' : '#ef4444' }}
                      >
                        {t.type === 'income' ? '+' : '-'}{formatCurrency(t.amount)}
                      </span>
                    </td>

                    {/* Category */}
                    <td>
                      <span className="badge-category">{t.category}</span>
                    </td>

                    {/* Date */}
                    <td className="text-muted">{new Date(t.date).toLocaleDateString()}</td>

                    {/* Type */}
                    <td>
                      <span className={t.type === 'income' ? 'badge-income' : 'badge-expense'}>
                        {t.type === 'income' ? 'Income' : 'Expense'}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="text-end">
                      <button
                        className="btn btn-sm btn-outline-danger border-0"
                        onClick={() => setDeleteTargetId(t._id)}
                        title="Delete Transaction"
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteTargetId && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold text-danger">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  Confirm Deletion
                </h6>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setDeleteTargetId(null)}
                ></button>
              </div>
              <div className="modal-body text-secondary small">
                Are you sure you want to permanently delete this transaction? This action cannot be undone.
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-sm btn-light"
                  onClick={() => setDeleteTargetId(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  onClick={handleConfirmDelete}
                >
                  Yes, Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
