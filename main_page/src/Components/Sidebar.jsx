import React, { useState } from 'react';
import '../assets/css/sidebar.css';
import '../assets/mediaQuery/sidebarMedia.css';

function Sidebar({ onToggle, activeTab = 'dashboard', onSelectTab = () => {} }) {
  const [openMenu, setOpenMenu] = useState(null);

  const menuItems = [
    { id: 'dashboard', label: 'Home', icon: '🏠' },
    {
      id: 'parties',
      label: 'Parties',
      icon: '👥',
      subItems: [
        { id: 'parties', label: 'Party Details' },
        { id: 'wa_connect', label: 'Whatsapp Connect' },
        { id: 'vyapar_network', label: 'Vyapar Network' },
      ],
    },
    { id: 'items', label: 'Items', icon: '🛍️' },
    {
      id: 'billing',
      label: 'Sale',
      icon: '🧾',
      subItems: [
        { id: 'billing', label: 'Sale Invoices' },
        { id: 'estimate', label: 'Estimate / Quotation' },
        { id: 'payment_in', label: 'Payment In' },
        { id: 'sale_order', label: 'Sale Order' },
        { id: 'sale_return', label: 'Sale Return' },
      ],
    },
    {
      id: 'purchase',
      label: 'Purchase & Expense',
      icon: '🛒',
      subItems: [
        { id: 'purchase', label: 'Purchase Bills' },
        { id: 'payment_out', label: 'Payment Out' },
        { id: 'expenses', label: 'Expenses' },
        { id: 'purchase_order', label: 'Purchase Order' },
        { id: 'purchase_return', label: 'Purchase Return' },
      ],
    },
    {
      id: 'grow',
      label: 'Grow Your Business',
      icon: '📈',
      subItems: [
        { id: 'google_profile', label: 'Google Profile Manager' },
        { id: 'marketing_tools', label: 'Marketing Tools' },
        { id: 'wa_marketing', label: 'WhatsApp Marketing' },
        { id: 'online_store', label: 'Online Store' },
        { id: 'smart_ads', label: 'Smart Ads' },
      ],
    },
    {
      id: 'cash_bank',
      label: 'Cash & Bank',
      icon: '🏦',
      subItems: [
        { id: 'bank_accounts', label: 'Bank Accounts' },
        { id: 'cash_in_hand', label: 'Cash In Hand' },
        { id: 'cheques', label: 'Cheques' },
        { id: 'loan_accounts', label: 'Loan Accounts' },
      ],
    },
    { id: 'reports', label: 'Reports', icon: '📊' },
    {
      id: 'sync_backup',
      label: 'Sync, Share & Backup',
      icon: '🔄',
      subItems: [
        { id: 'sync_share', label: 'Sync & Share' },
        { id: 'auto_backup', label: 'Auto Backup' },
        { id: 'backup_pc', label: 'Backup To Computer' },
        { id: 'restore_backup', label: 'Restore Backup' },
      ],
    },
    {
      id: 'utilities',
      label: 'Utilities',
      icon: '🔧',
      subItems: [
        { id: 'import_items', label: 'Import Items' },
        { id: 'barcode_gen', label: 'Barcode Generator' },
        { id: 'export_items', label: 'Export Items' },
        { id: 'recycle_bin', label: 'Recycle Bin' },
      ],
    },
    { id: 'settings', label: 'Settings', icon: '⚙️' },
  ];

  const handleMenuClick = (item) => {
    if (item.subItems) {
      setOpenMenu(openMenu === item.id ? null : item.id);
    } else {
      onSelectTab(item.id);
    }
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3 className="sidebar-title">Vyapar Menu</h3>
        <button className="toggleBtn" onClick={onToggle} title="Toggle Sidebar">
          ☰
        </button>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          const isOpen = openMenu === item.id;
          return (
            <div key={item.id} className="sidebar-group">
              <button
                className={`sidebar-nav-btn ${isActive ? 'active' : ''}`}
                onClick={() => handleMenuClick(item)}
                title={item.label}
              >
                <span className="sidebar-icon">{item.icon}</span>
                <span className="sidebar-label">{item.label}</span>
                {item.subItems && (
                  <span className="sidebar-arrow">{isOpen ? '▾' : '▸'}</span>
                )}
              </button>

              {item.subItems && isOpen && (
                <div className="sidebar-submenu">
                  {item.subItems.map((sub) => (
                    <button
                      key={sub.id}
                      className={`sidebar-sub-btn ${activeTab === sub.id ? 'active' : ''}`}
                      onClick={() => onSelectTab(sub.id)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}

export default Sidebar;