import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';

const INCOME_CATEGORIES = [
  'Pocket Money',
  'Scholarship',
  'Other',
];

const Income = () => {
  const [incomeList, setIncomeList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  // Form State for Add Income
  const [formData, setFormData] = useState({
    title: '',
    category: 'Pocket Money',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    description: '',
  });

  // State for Edit Modal
  const [editingIncome, setEditingIncome] = useState(null);
  // State for Delete Confirmation Modal
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Fetch all income records from backend
  const fetchIncome = async () => {
    try {
      setLoading(true);
      const res = await API.get('/transactions?type=income');
      if (res.data.success) {
        setIncomeList(res.data.data);
      }
    } catch (err) {
      console.error('Fetch Income Error:', err);
      showAlert('danger', err.response?.data?.message || 'Failed to load income records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  const showAlert = (type, message) => {
    setAlert({ type, message });
    setTimeout(() => setAlert({ type: '', message: '' }), 5000);
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add Income
  const handleAddIncome = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) return;

    setSubmitting(true);
    try {
      const res = await API.post('/transactions', {
        ...formData,
        type: 'income',
      });

      if (res.data.success) {
        showAlert('success', 'Income added successfully!');
        setFormData({
          title: '',
          category: 'Pocket Money',
          amount: '',
          date: new Date().toISOString().split('T')[0],
          description: '',
        });
        fetchIncome();
      }
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Error adding income');
    } finally {
      setSubmitting(false);
    }
  };

  // Delete Income Confirmation
  const handleConfirmDelete = async () => {
    if (!deleteTargetId) return;

    try {
      const res = await API.delete(`/transactions/${deleteTargetId}`);
      if (res.data.success) {
        showAlert('success', 'Income deleted successfully');
        setIncomeList(incomeList.filter((item) => item._id !== deleteTargetId));
        setDeleteTargetId(null);
      }
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Error deleting income');
      setDeleteTargetId(null);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (item) => {
    setEditingIncome({
      ...item,
      date: item.date ? item.date.split('T')[0] : '',
    });
  };

  // Save Edit
  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingIncome.title || !editingIncome.amount) return;

    try {
      const res = await API.put(`/transactions/${editingIncome._id}`, {
        title: editingIncome.title,
        amount: parseFloat(editingIncome.amount),
        category: editingIncome.category,
        date: editingIncome.date,
        description: editingIncome.description,
      });

      if (res.data.success) {
        showAlert('success', 'Income updated successfully!');
        setEditingIncome(null);
        fetchIncome();
      }
    } catch (err) {
      showAlert('danger', err.response?.data?.message || 'Error updating income');
    }
  };

  const totalIncomeSum = incomeList.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div>
      {/* Page Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1" style={{ letterSpacing: '-0.5px' }}>Income Management</h3>
          <p className="text-muted small mb-0">Record, categorize, and track your incoming earnings</p>
        </div>
        <div className="d-flex align-items-center gap-3 bg-white p-2 px-3 rounded-3 border">
          <span className="text-muted small">Total Earned:</span>
          <span className="fw-bold text-success fs-5">{formatCurrency(totalIncomeSum)}</span>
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

      <div className="row g-4">
        {/* Left Column: Add Income Form */}
        <div className="col-12 col-lg-4">
          <div className="custom-card p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <div className="summary-icon income" style={{ width: '38px', height: '38px', fontSize: '1.1rem' }}>
                <i className="bi bi-plus-circle-fill"></i>
              </div>
              <h5 className="fw-bold mb-0">Add Income</h5>
            </div>

            <form onSubmit={handleAddIncome}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Source / Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-control"
                  placeholder="e.g. Monthly Allowance, Project"
                  value={formData.title}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Category *</label>
                <select
                  name="category"
                  className="form-select"
                  value={formData.category}
                  onChange={handleInputChange}
                  required
                >
                  {INCOME_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Amount (₹) *</label>
                <div className="input-group">
                  <span className="input-group-text bg-light">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    name="amount"
                    className="form-control"
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-secondary">Date *</label>
                <input
                  type="date"
                  name="date"
                  className="form-control"
                  value={formData.date}
                  onChange={handleInputChange}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-secondary">Description (Optional)</label>
                <textarea
                  name="description"
                  className="form-control"
                  rows="2"
                  placeholder="Optional details or source note..."
                  value={formData.description}
                  onChange={handleInputChange}
                ></textarea>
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
                    <i className="bi bi-plus-lg"></i>
                    <span>Add Income</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Income Items List */}
        <div className="col-12 col-lg-8">
          <div className="custom-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h5 className="fw-bold mb-1">Income Records</h5>
                <p className="text-muted small mb-0">{incomeList.length} sources recorded</p>
              </div>
            </div>

            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Source</th>
                    <th>Category</th>
                    <th>Date</th>
                    <th className="text-end">Amount</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        <div className="spinner-border spinner-border-sm text-primary me-2"></div>
                        Loading income records...
                      </td>
                    </tr>
                  ) : incomeList.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4 text-muted">
                        No income recorded yet. Use the form to record your first income!
                      </td>
                    </tr>
                  ) : (
                    incomeList.map((item) => (
                      <tr key={item._id}>
                        <td>
                          <div className="d-flex align-items-center gap-2">
                            <div
                              className="rounded-circle d-flex align-items-center justify-content-center bg-success-subtle text-success"
                              style={{ width: '34px', height: '34px', fontSize: '0.85rem' }}
                            >
                              <i className="bi bi-arrow-down-left"></i>
                            </div>
                            <div>
                              <div className="fw-semibold text-dark">{item.title}</div>
                              {item.description && (
                                <small className="text-muted d-block text-truncate" style={{ maxWidth: '200px' }}>
                                  {item.description}
                                </small>
                              )}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="badge-category">{item.category}</span>
                        </td>
                        <td className="text-muted">
                          {new Date(item.date).toLocaleDateString()}
                        </td>
                        <td className="text-end fw-bold text-success">
                          +{formatCurrency(item.amount)}
                        </td>
                        <td className="text-end">
                          <button
                            className="btn btn-sm btn-outline-primary border-0 me-1"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit"
                          >
                            <i className="bi bi-pencil-square"></i>
                          </button>
                          <button
                            className="btn btn-sm btn-outline-danger border-0"
                            onClick={() => setDeleteTargetId(item._id)}
                            title="Delete"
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
        </div>
      </div>

      {/* Edit Income Modal */}
      {editingIncome && (
        <div
          className="modal show d-block"
          style={{ backgroundColor: 'rgba(15, 23, 42, 0.5)' }}
          tabIndex="-1"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">
                  <i className="bi bi-pencil-square me-2 text-primary"></i>
                  Edit Income
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setEditingIncome(null)}
                ></button>
              </div>
              <form onSubmit={handleSaveEdit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Source / Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editingIncome.title}
                      onChange={(e) =>
                        setEditingIncome({ ...editingIncome, title: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Category *</label>
                    <select
                      className="form-select"
                      value={editingIncome.category}
                      onChange={(e) =>
                        setEditingIncome({ ...editingIncome, category: e.target.value })
                      }
                    >
                      {INCOME_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Amount (₹) *</label>
                    <div className="input-group">
                      <span className="input-group-text bg-light">₹</span>
                      <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={editingIncome.amount}
                        onChange={(e) =>
                          setEditingIncome({ ...editingIncome, amount: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={editingIncome.date}
                      onChange={(e) =>
                        setEditingIncome({ ...editingIncome, date: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-3">
                    <label className="form-label small fw-semibold text-secondary">Description</label>
                    <textarea
                      className="form-control"
                      rows="2"
                      value={editingIncome.description || ''}
                      onChange={(e) =>
                        setEditingIncome({ ...editingIncome, description: e.target.value })
                      }
                    ></textarea>
                  </div>
                </div>
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => setEditingIncome(null)}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-gradient">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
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
                Are you sure you want to delete this income record?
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

export default Income;
