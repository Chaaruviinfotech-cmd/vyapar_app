import React, { useState } from 'react';
import '../assets/css/header.css';
import '../assets/mediaQuery/headerMedia.css';

function Header({
  businessName = 'Vyapar Pro',
  onLogout = () => {},
  onSelectTab = () => {},
  onOpenSettings = () => {},
}) {
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <header className="header">
      <div className="header-brand-wrap">
        <h2 className="header-brand-title">
          {businessName || 'Vyapar Billing Pro'}
        </h2>
      </div>

      <div className="header-actions">
        <button onClick={() => onSelectTab('billing')} className="btn-primary-grad" style={{ padding: '6px 12px', fontSize: '11.5px' }}>
          + Add Sale
        </button>

        <button onClick={() => onSelectTab('purchase')} className="btn-edit" style={{ padding: '6px 12px', fontSize: '11.5px', margin: 0 }}>
          + Add Purchase
        </button>

        <button
          type="button"
          className="btn-edit"
          style={{ padding: '6px 10px', fontSize: '14px', margin: 0, borderRadius: '50%' }}
          title="Notifications"
          onClick={() => alert('No new notifications')}
        >
          🔔
        </button>

        {/* Profile Avatar + Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setShowProfileMenu((prev) => !prev)}
            style={{
              width: '34px',
              height: '34px',
              borderRadius: '50%',
              border: '2px solid var(--primary-light)',
              background: 'var(--primary-gradient)',
              color: '#fff',
              fontSize: '15px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Profile & Settings"
          >
            👤
          </button>

          {showProfileMenu && (
            <div
              style={{
                position: 'absolute',
                right: 0,
                top: '42px',
                width: '160px',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color)',
                borderRadius: '10px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.12)',
                padding: '6px',
                zIndex: 2000,
                display: 'flex',
                flexDirection: 'column',
                gap: '4px',
              }}
            >
              <button
                type="button"
                onClick={() => { setShowProfileMenu(false); onOpenSettings('profile'); }}
                className="sidebar-sub-btn"
              >
                👤 Profile
              </button>
              <button
                type="button"
                onClick={() => { setShowProfileMenu(false); onOpenSettings('company'); }}
                className="sidebar-sub-btn"
              >
                ⚙️ Settings
              </button>
              <button
                type="button"
                onClick={() => { setShowProfileMenu(false); onLogout(); }}
                className="sidebar-sub-btn"
                style={{ color: '#DC2626', fontWeight: '600' }}
              >
                🚪 Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;