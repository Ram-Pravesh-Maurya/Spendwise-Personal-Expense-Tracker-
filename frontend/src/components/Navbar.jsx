import React from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ onToggleSidebar, pageTitle = 'Dashboard' }) => {
  const { user } = useAuth();

  const currentDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  // Calculate user initials
  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'SW';

  return (
    <header className="top-navbar">
      <div className="d-flex align-items-center gap-3">
        <button
          className="mobile-toggle"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <i className="bi bi-list"></i>
        </button>
        <div>
          <h2 className="page-title">{pageTitle}</h2>
          <p className="page-subtitle text-muted d-none d-sm-block">
            Track your finances, monitor savings, and achieve goals
          </p>
        </div>
      </div>

      <div className="d-flex align-items-center gap-3">
        {/* Date display */}
        <div className="d-none d-md-flex align-items-center gap-2 text-muted small bg-light px-3 py-2 rounded-3 border">
          <i className="bi bi-calendar3 text-primary"></i>
          <span>{currentDate}</span>
        </div>

        {/* User profile preview */}
        <div className="user-badge ps-2 border-start">
          <div className="user-avatar">
            {initials}
          </div>
          <div className="d-none d-sm-block">
            <div className="fw-semibold small lh-1 text-dark">
              {user?.name || 'Account'}
            </div>
            <span className="text-muted text-truncate d-inline-block" style={{ fontSize: '0.75rem', maxWidth: '140px' }}>
              {user?.email || 'Logged In'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
