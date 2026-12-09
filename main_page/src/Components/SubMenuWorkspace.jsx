import React, { useState } from 'react';
import '../assets/css/forms.css';

const SUBMENU_CONFIG = {
  vyapar_network: {
    title: 'Vyapar Network',
    subtitle: 'Connect with verified suppliers & buyers on the Vyapar Network',
    badge: 'Network',
    primaryAction: '+ Invite Party',
    columns: ['Business Name', 'GSTIN', 'City', 'Status', 'Action'],
    sampleRows: [
      ['Shree Ganesh Traders', '27AABCS1429B1Z', 'Pune', 'Connected', 'View'],
      ['Mahalaxmi Distributors', '21AABCM9821K1Z', 'Bhubaneswar', 'Pending', 'Accept'],
    ],
  },
  estimate: {
    title: 'Estimate / Quotation',
    subtitle: 'Create and share professional estimates & quotations with customers',
    badge: 'Sale',
    primaryAction: '+ New Estimate',
    columns: ['Estimate No', 'Customer', 'Date', 'Amount', 'Status'],
    sampleRows: [
      ['EST-101', 'Bikram Traders', '2026-12-08', '₹ 12,500.00', 'Open'],
    ],
  },
  payment_in: {
    title: 'Payment In',
    subtitle: 'Record customer payments received via Cash, UPI, or Bank',
    badge: 'Sale',
    primaryAction: '+ Add Payment In',
    columns: ['Receipt No', 'Party Name', 'Mode', 'Date', 'Amount'],
    sampleRows: [
      ['REC-201', 'Bikram Traders', 'UPI', '2026-12-08', '₹ 5,000.00'],
    ],
  },
  sale_order: {
    title: 'Sale Order',
    subtitle: 'Track confirmed customer orders before generating final invoices',
    badge: 'Sale',
    primaryAction: '+ New Sale Order',
    columns: ['Order No', 'Customer', 'Due Date', 'Total', 'Status'],
    sampleRows: [
      ['SO-301', 'Om Sai Enterprises', '2026-12-10', '₹ 18,200.00', 'Pending'],
    ],
  },
  sale_return: {
    title: 'Sale Return (Credit Note)',
    subtitle: 'Manage returned goods and issue credit notes to customers',
    badge: 'Sale',
    primaryAction: '+ New Sale Return',
    columns: ['Return No', 'Customer', 'Invoice Ref', 'Date', 'Amount'],
    sampleRows: [
      ['CN-101', 'Bikram Traders', 'INV-1001', '2026-12-08', '₹ 1,200.00'],
    ],
  },
  payment_out: {
    title: 'Payment Out',
    subtitle: 'Record payments made to suppliers and vendors',
    badge: 'Purchase',
    primaryAction: '+ Add Payment Out',
    columns: ['Voucher No', 'Supplier', 'Mode', 'Date', 'Amount'],
    sampleRows: [
      ['PAY-101', 'Kalinga Wholesale', 'Bank Transfer', '2026-12-08', '₹ 8,000.00'],
    ],
  },
  expenses: {
    title: 'Expenses',
    subtitle: 'Track daily business expenses like rent, electricity, and transport',
    badge: 'Expense',
    primaryAction: '+ Add Expense',
    columns: ['Category', 'Description', 'Payment Mode', 'Date', 'Amount'],
    sampleRows: [
      ['Transport', 'Delivery Van Fuel', 'Cash', '2026-12-08', '₹ 1,500.00'],
    ],
  },
  purchase_order: {
    title: 'Purchase Order',
    subtitle: 'Create purchase orders for suppliers and track incoming stock',
    badge: 'Purchase',
    primaryAction: '+ New Purchase Order',
    columns: ['PO No', 'Supplier', 'Expected Date', 'Amount', 'Status'],
    sampleRows: [
      ['PO-401', 'Kalinga Wholesale', '2026-12-12', '₹ 24,000.00', 'Ordered'],
    ],
  },
  purchase_return: {
    title: 'Purchase Return (Debit Note)',
    subtitle: 'Return damaged or excess stock to suppliers',
    badge: 'Purchase',
    primaryAction: '+ New Purchase Return',
    columns: ['Debit Note No', 'Supplier', 'Bill Ref', 'Date', 'Amount'],
    sampleRows: [
      ['DN-101', 'Kalinga Wholesale', 'BILL-09', '2026-12-08', '₹ 950.00'],
    ],
  },
  google_profile: {
    title: 'Google Profile Manager',
    subtitle: 'Manage your Google Business Profile, timings, and customer reviews',
    badge: 'Growth',
    primaryAction: 'Connect Google Profile',
    columns: ['Store Name', 'Location', 'Rating', 'Status', 'Action'],
    sampleRows: [
      ['My Business Store', 'Main Market', '4.8 ★', 'Ready to Link', 'Setup'],
    ],
  },
  marketing_tools: {
    title: 'Marketing Tools',
    subtitle: 'Create festival posters, greeting cards, and offer banners',
    badge: 'Growth',
    primaryAction: '+ Create Poster',
    columns: ['Template', 'Category', 'Format', 'Last Used', 'Action'],
    sampleRows: [
      ['Festive Sale 20% Off', 'Offer Banner', 'PNG / WhatsApp', 'Today', 'Use'],
    ],
  },
  wa_marketing: {
    title: 'WhatsApp Marketing',
    subtitle: 'Send bulk offers, payment reminders, and catalogs on WhatsApp',
    badge: 'Growth',
    primaryAction: '+ New Campaign',
    columns: ['Campaign Name', 'Audience', 'Sent', 'Delivered', 'Status'],
    sampleRows: [
      ['Weekend Discount', 'All Customers', '0', '0', 'Draft'],
    ],
  },
  online_store: {
    title: 'Online Store',
    subtitle: 'Launch your digital catalog and accept online orders directly',
    badge: 'Growth',
    primaryAction: 'Share Store Link',
    columns: ['Product', 'Price', 'Stock', 'Visibility', 'Action'],
    sampleRows: [
      ['Sample Product', '₹ 499.00', '25 PCS', 'Published', 'Edit'],
    ],
  },
  smart_ads: {
    title: 'Smart Ads',
    subtitle: 'Promote your business locally with automated ad campaigns',
    badge: 'Growth',
    primaryAction: '+ Launch Ad',
    columns: ['Ad Title', 'Budget/Day', 'Reach', 'Clicks', 'Status'],
    sampleRows: [
      ['Local Store Promo', '₹ 200', '0', '0', 'Paused'],
    ],
  },
  sync_share: {
    title: 'Sync & Share',
    subtitle: 'Sync your business data across desktop and mobile devices',
    badge: 'Backup',
    primaryAction: 'Sync Now',
    columns: ['Device', 'Last Synced', 'Pending Queue', 'Status', 'Action'],
    sampleRows: [
      ['This Desktop App', 'Just Now', '0', 'Active', 'Sync'],
    ],
  },
  auto_backup: {
    title: 'Auto Backup',
    subtitle: 'Configure automatic daily backups to keep your billing data safe',
    badge: 'Backup',
    primaryAction: 'Enable Auto Backup',
    columns: ['Schedule', 'Destination', 'Last Backup', 'Size', 'Status'],
    sampleRows: [
      ['Daily 09:00 PM', 'Local + Cloud', 'Today', '2.4 MB', 'Enabled'],
    ],
  },
  backup_pc: {
    title: 'Backup To Computer',
    subtitle: 'Download a full local backup file (.json / .db) to your computer',
    badge: 'Backup',
    primaryAction: 'Download Backup',
    columns: ['Backup File', 'Created On', 'Records', 'Size', 'Action'],
    sampleRows: [
      ['vyapar_backup_2026_12_08.json', '2026-12-08', 'All Modules', '1.8 MB', 'Download'],
    ],
  },
  restore_backup: {
    title: 'Restore Backup',
    subtitle: 'Restore your business data from a previously saved backup file',
    badge: 'Backup',
    primaryAction: 'Choose Backup File',
    columns: ['Backup Name', 'Date', 'Modules', 'Status', 'Action'],
    sampleRows: [
      ['vyapar_backup_latest.json', '2026-12-08', 'All Modules', 'Ready', 'Restore'],
    ],
  },
  import_items: {
    title: 'Import Items',
    subtitle: 'Bulk import products & services using Excel / CSV template',
    badge: 'Utilities',
    primaryAction: 'Upload CSV / Excel',
    columns: ['Batch', 'File Name', 'Items Count', 'Date', 'Status'],
    sampleRows: [
      ['IMP-01', 'items_template.csv', '0', '2026-12-08', 'Ready'],
    ],
  },
  barcode_gen: {
    title: 'Barcode Generator',
    subtitle: 'Generate and print barcode labels for your inventory items',
    badge: 'Utilities',
    primaryAction: '+ Generate Barcode',
    columns: ['Item Name', 'SKU / Code', 'Price', 'Label Size', 'Action'],
    sampleRows: [
      ['Sample Item', '890123456789', '₹ 250.00', '50x25mm', 'Print'],
    ],
  },
  export_items: {
    title: 'Export Items',
    subtitle: 'Export your complete item catalog and stock levels to Excel / CSV',
    badge: 'Utilities',
    primaryAction: 'Export to Excel',
    columns: ['Export Type', 'Includes', 'Format', 'Last Export', 'Action'],
    sampleRows: [
      ['Full Item Master', 'Name, HSN, Price, Stock', '.CSV / .XLSX', 'Today', 'Export'],
    ],
  },
  recycle_bin: {
    title: 'Recycle Bin',
    subtitle: 'View and restore recently deleted parties, items, or invoices',
    badge: 'Utilities',
    primaryAction: 'Empty Bin',
    columns: ['Type', 'Name / Ref', 'Deleted On', 'Deleted By', 'Action'],
    sampleRows: [
      ['Party', 'Demo Customer', '2026-12-08', 'Admin', 'Restore'],
    ],
  },
};

function SubMenuWorkspace({ tabId }) {
  const config = SUBMENU_CONFIG[tabId] || {
    title: tabId.replace(/_/g, ' ').toUpperCase(),
    subtitle: 'Manage records and operations for this section',
    badge: 'Module',
    primaryAction: '+ Add New',
    columns: ['Reference', 'Details', 'Date', 'Status'],
  };

  const [search, setSearch] = useState('');
  const [notice, setNotice] = useState('');
  const [rows] = useState([]);

  const filteredRows = rows.filter((row) =>
    row.some((cell) => String(cell).toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="form-page-container" style={{ padding: '20px' }}>
      <div
        className="card shadow-sm border-0 mb-3"
        style={{ borderRadius: '12px', padding: '20px', background: '#ffffff' }}
      >
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span
              className="badge bg-primary-subtle text-primary mb-2"
              style={{ fontSize: '12px', padding: '5px 10px' }}
            >
              {config.badge}
            </span>
            <h5 className="mb-1 fw-bold" style={{ fontSize: '18px' }}>{config.title}</h5>
            <p className="text-muted mb-0" style={{ fontSize: '13px' }}>
              {config.subtitle}
            </p>
          </div>
          <div className="d-flex gap-2 align-items-center" style={{ flexWrap: 'nowrap' }}>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder={`Search ${config.title}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: '210px', height: '36px', fontSize: '13px' }}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm fw-semibold"
              style={{
                whiteSpace: 'nowrap',
                padding: '7px 14px',
                fontSize: '13px',
                height: '36px',
                flexShrink: 0,
              }}
              onClick={() => setNotice(`${config.primaryAction} clicked for ${config.title}`)}
            >
              {config.primaryAction}
            </button>
          </div>
        </div>

        {notice && (
          <div className="alert alert-info mt-3 mb-0 py-2 d-flex justify-content-between align-items-center">
            <span>{notice}</span>
            <button
              type="button"
              className="btn-close"
              aria-label="Close"
              onClick={() => setNotice('')}
            />
          </div>
        )}
      </div>

      <div
        className="card shadow-sm border-0"
        style={{ borderRadius: '12px', padding: '16px', background: '#ffffff' }}
      >
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                {config.columns.map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredRows.length > 0 ? (
                filteredRows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>{cell}</td>
                    ))}
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={config.columns.length} className="text-center text-muted py-4">
                    No matching records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default SubMenuWorkspace;
