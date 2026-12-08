import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';

const DEFAULT_SETTINGS = {
  company: {
    businessName: '',
    gstin: '',
    phone: '',
    email: '',
    address: '',
  },
  profile: {
    ownerName: '',
    phone: '',
  },
  tableColumns: {
    parties: { name: true, type: true, phone: true, gstin: true, balance: true },
    purchases: { billNo: true, supplier: true, item: true, qty: true, rate: true, gst: true, total: true },
    invoices: { invoiceNo: true, customer: true, phone: true, subtotal: true, tax: true, grandTotal: true, waStatus: true },
  },
  pdf: {
    widthMm: 210,
    heightMm: 297,
    showLogo: true,
    showName: true,
    showMobile: true,
    showEmail: true,
  },
  desktop: {
    fontSize: '12.5px',
    fontFamily: 'Poppins, sans-serif',
    primaryColor: '#0284C7',
    primaryLight: '#38BDF8',
    primaryDark: '#0369A1',
  },
};

const COLOR_PALETTES = [
  { name: 'Sky Blue', primary: '#0284C7', light: '#38BDF8', dark: '#0369A1' },
  { name: 'Emerald', primary: '#059669', light: '#10B981', dark: '#065F46' },
  { name: 'Indigo', primary: '#4F46E5', light: '#818CF8', dark: '#3730A3' },
  { name: 'Rose', primary: '#E11D48', light: '#FB7185', dark: '#9F1239' },
  { name: 'Amber', primary: '#D97706', light: '#FBBF24', dark: '#92400E' },
];

export function applyDesktopTheme(desktop) {
  if (!desktop) return;
  const root = document.documentElement;
  root.style.setProperty('--primary', desktop.primaryColor);
  root.style.setProperty('--primary-light', desktop.primaryLight);
  root.style.setProperty('--primary-dark', desktop.primaryDark);
  document.body.style.fontSize = desktop.fontSize;
  document.body.style.fontFamily = desktop.fontFamily;
}

export function getSavedSettings() {
  try {
    const raw = localStorage.getItem('vyapar_settings');
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function Settings({ initialSubTab = 'company', business = {}, onSettingsSaved = () => {} }) {
  const [subTab, setSubTab] = useState(initialSubTab);
  const [settings, setSettings] = useState(() => {
    const saved = getSavedSettings();
    return {
      ...saved,
      company: {
        ...saved.company,
        businessName: saved.company.businessName || business?.business_name || '',
        phone: saved.company.phone || business?.phone || '',
        gstin: saved.company.gstin || business?.gstin || '',
      },
      profile: {
        ...saved.profile,
        ownerName: saved.profile.ownerName || business?.owner_name || '',
        phone: saved.profile.phone || business?.phone || '',
      },
    };
  });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    setSubTab(initialSubTab);
  }, [initialSubTab]);

  const handleSave = () => {
    localStorage.setItem('vyapar_settings', JSON.stringify(settings));
    applyDesktopTheme(settings.desktop);
    onSettingsSaved(settings);
    setSavedMsg('Settings saved successfully! ✓');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  const toggleCol = (tableKey, colKey) => {
    setSettings((prev) => ({
      ...prev,
      tableColumns: {
        ...prev.tableColumns,
        [tableKey]: {
          ...prev.tableColumns[tableKey],
          [colKey]: !prev.tableColumns[tableKey][colKey],
        },
      },
    }));
  };

  const tabs = [
    { id: 'company', label: '🏢 Company Settings' },
    { id: 'profile', label: '👤 Profile' },
    { id: 'tables', label: '📋 Table Columns' },
    { id: 'pdf', label: '📄 PDF Settings' },
    { id: 'desktop', label: '🎨 Desktop & Theme' },
  ];

  return (
    <div className="form-stack">
      <div className="form-card">
        <div className="form-header-row">
          <h4 className="form-card-title">⚙️ Software Settings</h4>
          <button onClick={handleSave} className="btn-primary-grad">
            Save All Settings
          </button>
        </div>

        {savedMsg && <div className="alert-success">{savedMsg}</div>}

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setSubTab(t.id)}
              className={subTab === t.id ? 'btn-primary-grad' : 'btn-edit'}
              style={{ padding: '7px 14px', fontSize: '12px' }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* 1. COMPANY SETTINGS */}
        {subTab === 'company' && (
          <div className="form-grid-auto">
            <div>
              <label className="form-label">Business Name</label>
              <input className="form-input" value={settings.company.businessName} onChange={(e) => setSettings({ ...settings, company: { ...settings.company, businessName: e.target.value } })} />
            </div>
            <div>
              <label className="form-label">GSTIN</label>
              <input className="form-input" value={settings.company.gstin} onChange={(e) => setSettings({ ...settings, company: { ...settings.company, gstin: e.target.value } })} />
            </div>
            <div>
              <label className="form-label">Mobile Number</label>
              <input className="form-input" value={settings.company.phone} onChange={(e) => setSettings({ ...settings, company: { ...settings.company, phone: e.target.value } })} />
            </div>
            <div>
              <label className="form-label">Email</label>
              <input className="form-input" value={settings.company.email} onChange={(e) => setSettings({ ...settings, company: { ...settings.company, email: e.target.value } })} />
            </div>
            <div>
              <label className="form-label">Address</label>
              <input className="form-input" value={settings.company.address} onChange={(e) => setSettings({ ...settings, company: { ...settings.company, address: e.target.value } })} />
            </div>
          </div>
        )}

        {/* 2. PROFILE SETTINGS */}
        {subTab === 'profile' && (
          <div className="form-grid-auto">
            <div>
              <label className="form-label">Owner Name</label>
              <input className="form-input" value={settings.profile.ownerName} onChange={(e) => setSettings({ ...settings, profile: { ...settings.profile, ownerName: e.target.value } })} />
            </div>
            <div>
              <label className="form-label">Registered Phone</label>
              <input className="form-input" value={settings.profile.phone} disabled />
            </div>
          </div>
        )}

        {/* 3. TABLE COLUMNS VISIBILITY */}
        {subTab === 'tables' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
            {Object.entries(settings.tableColumns).map(([tableKey, cols]) => (
              <div key={tableKey} style={{ background: '#F8FAFC', padding: '14px', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <h5 style={{ margin: '0 0 10px 0', fontSize: '13px', color: 'var(--primary-dark)', textTransform: 'capitalize' }}>
                  {tableKey} Table Columns
                </h5>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  {Object.entries(cols).map(([colKey, isChecked]) => (
                    <label key={colKey} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', cursor: 'pointer', textTransform: 'capitalize' }}>
                      <input type="checkbox" checked={isChecked} onChange={() => toggleCol(tableKey, colKey)} />
                      <span>{colKey}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* 4. PDF SETTINGS */}
        {subTab === 'pdf' && (
          <div className="form-stack">
            <div className="form-grid-auto">
              <div>
                <label className="form-label">PDF Width (mm)</label>
                <input type="number" className="form-input" value={settings.pdf.widthMm} onChange={(e) => setSettings({ ...settings, pdf: { ...settings.pdf, widthMm: Number(e.target.value) } })} />
              </div>
              <div>
                <label className="form-label">PDF Height (mm)</label>
                <input type="number" className="form-input" value={settings.pdf.heightMm} onChange={(e) => setSettings({ ...settings, pdf: { ...settings.pdf, heightMm: Number(e.target.value) } })} />
              </div>
            </div>
            <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
              {[
                { key: 'showLogo', label: 'Show Company Logo' },
                { key: 'showName', label: 'Show Company Name' },
                { key: 'showMobile', label: 'Show Mobile Number' },
                { key: 'showEmail', label: 'Show Email' },
              ].map((opt) => (
                <label key={opt.key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={settings.pdf[opt.key]}
                    onChange={() => setSettings({ ...settings, pdf: { ...settings.pdf, [opt.key]: !settings.pdf[opt.key] } })}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {/* 5. DESKTOP & THEME SETTINGS */}
        {subTab === 'desktop' && (
          <div className="form-stack">
            <div className="form-grid-auto">
              <div>
                <label className="form-label">Font Size</label>
                <select className="form-input" value={settings.desktop.fontSize} onChange={(e) => setSettings({ ...settings, desktop: { ...settings.desktop, fontSize: e.target.value } })}>
                  <option value="11.5px">Small (11.5px)</option>
                  <option value="12.5px">Medium (12.5px)</option>
                  <option value="14px">Large (14px)</option>
                </select>
              </div>
              <div>
                <label className="form-label">Font Family</label>
                <select className="form-input" value={settings.desktop.fontFamily} onChange={(e) => setSettings({ ...settings, desktop: { ...settings.desktop, fontFamily: e.target.value } })}>
                  <option value="Poppins, sans-serif">Poppins</option>
                  <option value="Inter, sans-serif">Inter</option>
                  <option value="Roboto, sans-serif">Roboto</option>
                  <option value="system-ui, sans-serif">System Default</option>
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Theme Color Palette</label>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                {COLOR_PALETTES.map((pal) => (
                  <button
                    key={pal.name}
                    type="button"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        desktop: { ...settings.desktop, primaryColor: pal.primary, primaryLight: pal.light, primaryDark: pal.dark },
                      })
                    }
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      border: settings.desktop.primaryColor === pal.primary ? `2px solid ${pal.dark}` : '1px solid #D1D5DB',
                      background: '#FFFFFF',
                      fontSize: '12px',
                      fontWeight: '600',
                      cursor: 'pointer',
                    }}
                  >
                    <span style={{ width: '16px', height: '16px', borderRadius: '50%', background: pal.primary, display: 'inline-block' }} />
                    <span>{pal.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Settings;
