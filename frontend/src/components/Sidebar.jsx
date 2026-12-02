import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Sidebar = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    // Perform authentication logout
    logout();
    navigate('/login');
    if (onClose) onClose();
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { path: '/expenses', label: 'Expenses', icon: 'bi-arrow-up-right-circle-fill' },
    { path: '/income', label: 'Income', icon: 'bi-arrow-down-left-circle-fill' },
    { path: '/budget', label: 'Budget', icon: 'bi-pie-chart-fill' },
    { path: '/transactions', label: 'Transactions', icon: 'bi-receipt-cutoff' },
  ];

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && <div className="sidebar-overlay" onClick={onClose}></div>}

      <aside className={`sidebar ${isOpen ? 'show' : ''}`}>
        {/* Brand Header */}
        <div className="sidebar-brand">
          <div className="brand-icon">
            <i className="bi-wallet2"></i>
          </div>
          <div>
            <h1 className="brand-name mb-0">SpendWise</h1>
            <span className="brand-tag">Expense Tracker</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="sidebar-menu">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''}`
              }
            >
              <i className={`bi ${item.icon}`}></i>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer Logout */}
        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <i className="bi bi-box-arrow-right"></i>
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
