import React, { useState, useEffect, useRef } from 'react';
import '../assets/css/home.css';
import '../assets/mediaQuery/homeMedia.css';
import { io } from 'socket.io-client';
import { useDispatch } from 'react-redux';
import { generateQrAction } from '../Services/Actions/whatsapp_qr_APi';
import { fetchReportsAction } from '../Services/Actions/cashBankActions';
import localDB from '../Services/indexedDB/db_config';
import Header from '../Components/Header';
import Sidebar from '../Components/Sidebar';
import WhatsAppModal from '../Components/WhatsAppModal';
import Register from './Register';
import PartyForm from '../Components/PartyForm';
import PurchaseForm from '../Components/PurchaseForm';
import BillGenerate from '../Components/BillGenerate';
import ItemForm from '../Components/ItemForm';
import CashBank from '../Components/CashBank';
import Reports from '../Components/Reports';
import SubMenuWorkspace from '../Components/SubMenuWorkspace';
import Settings, { getSavedSettings, applyDesktopTheme } from './Settings';

const API_BASE = 'http://localhost:5001/api';

function Home({ business = {}, onLogout = () => {} }) {
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [settingsSubTab, setSettingsSubTab] = useState('company');
  const [appSettings, setAppSettings] = useState(() => getSavedSettings());
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [dashStats, setDashStats] = useState({ totalSales: 0, totalPurchases: 0 });

  useEffect(() => {
    applyDesktopTheme(appSettings.desktop);
    if (business?.id) {
      dispatch(fetchReportsAction(business.id)).then((data) => {
        if (data?.success) {
          setDashStats({
            totalSales: Number(data.report.totalSales || 0),
            totalPurchases: Number(data.report.totalPurchases || 0),
          });
        }
      });
    }
  }, [business?.id]);

  const openSettings = (subTab = 'company') => {
    setSettingsSubTab(subTab);
    setActiveTab('settings');
  };

  // WhatsApp Live Socket States
  const [waConnected, setWaConnected] = useState(Boolean(business?.whatsapp_connected));
  const [waStatus, setWaStatus] = useState(business?.whatsapp_connected ? 'CONNECTED' : 'IDLE');
  const [qrCodeUrl, setQrCodeUrl] = useState(null);
  const [connectedPhone, setConnectedPhone] = useState(business?.phone || '');
  const socketRef = useRef(null);

  const businessId = business?.id || 'default_biz';

  useEffect(() => {
    const socket = io('http://localhost:5001');
    socketRef.current = socket;

    socket.on('connect', () => {
      socket.emit('join_business_room', { businessId });
    });

    socket.on('whatsapp_qr', (data) => {
      setQrCodeUrl(data.qrCodeUrl);
      setWaStatus('SCANNING');
    });

    socket.on('whatsapp_status', (data) => {
      setWaStatus(data.status);
      if (data.status === 'CONNECTED') {
        setWaConnected(true);
        if (data.phone) setConnectedPhone(data.phone);
        setQrCodeUrl(null);
        const saved = localStorage.getItem('vyapar_business');
        if (saved) {
          const parsed = JSON.parse(saved);
          parsed.whatsapp_connected = true;
          localStorage.setItem('vyapar_business', JSON.stringify(parsed));
        }
      } else if (data.status === 'IDLE') {
        setWaConnected(false);
        const saved = localStorage.getItem('vyapar_business');
        if (saved) {
          const parsed = JSON.parse(saved);
          parsed.whatsapp_connected = false;
          localStorage.setItem('vyapar_business', JSON.stringify(parsed));
        }
      }
    });

    return () => {
      socket.off('whatsapp_qr');
      socket.off('whatsapp_status');
      socket.disconnect();
    };
  }, [businessId]);

  const dispatch = useDispatch();

  // Auto-Sync Offline Pending Data when Internet comes back
  useEffect(() => {
    const syncPendingData = async () => {
      try {
        const pendingInvoices = await localDB.invoices.where('sync_status').equals('PENDING').toArray();
        const pendingPurchases = await localDB.purchases.where('sync_status').equals('PENDING').toArray();
        const pendingParties = await localDB.parties.where('sync_status').equals('PENDING').toArray();

        if (pendingInvoices.length === 0 && pendingPurchases.length === 0 && pendingParties.length === 0) return;

        const res = await fetch(`${API_BASE}/sync/push`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            invoices: pendingInvoices,
            purchases: pendingPurchases,
            parties: pendingParties,
          }),
        });

        if (res.ok) {
          for (const inv of pendingInvoices) await localDB.invoices.update(inv.id, { sync_status: 'SYNCED' });
          for (const pur of pendingPurchases) await localDB.purchases.update(pur.id, { sync_status: 'SYNCED' });
          for (const par of pendingParties) await localDB.parties.update(par.id, { sync_status: 'SYNCED' });
          console.log('All offline data synced to MySQL!');
          window.dispatchEvent(new Event('offline_data_synced'));
        }
      } catch (err) {
        console.error('Auto-sync failed:', err);
      }
    };

    window.addEventListener('online', syncPendingData);
    return () => window.removeEventListener('online', syncPendingData);
  }, []);

  const handleStartScan = async () => {
    setWaStatus('LOADING');
    setQrCodeUrl(null);
    await dispatch(generateQrAction(businessId));
  };

  return (
    <div className={`layout ${isOpen ? '' : 'collapsed'}`}>
      <Header
        businessName={business?.business_name}
        onLogout={onLogout}
        onSelectTab={setActiveTab}
        onOpenSettings={openSettings}
      />
      <Sidebar
        onToggle={() => setIsOpen((prev) => !prev)}
        activeTab={activeTab}
        onSelectTab={(tab) => setActiveTab(tab)}
      />

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <>
            <div className="dash-banner">
              <div>
                <h2 style={{ margin: '0 0 6px 0', fontSize: '22px', fontWeight: '700' }}>
                  {business?.business_name ? `${business.business_name} — Dashboard` : 'Billing & Invoicing Dashboard'}
                </h2>
                <p style={{ margin: 0, fontSize: '13px', opacity: 0.9 }}>
                  Create bills, manage stock, and share invoices with customers directly.
                </p>
              </div>
            </div>

            {/* Client Received vs Party Paid Summary Card */}
            <div
              style={{
                backgroundColor: 'var(--card-bg)',
                padding: '18px 22px',
                borderRadius: '14px',
                border: '1px solid var(--border-color)',
                boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)',
                marginBottom: '20px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h4 style={{ margin: 0, fontSize: '14.5px', color: 'var(--primary-dark)', fontWeight: '700' }}>
                  💰 Payment Overview (Client Received vs Party Paid)
                </h4>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: '600' }}>
                  Net Balance: <b style={{ color: '#059669' }}>₹{(dashStats.totalSales - dashStats.totalPurchases).toFixed(2)}</b>
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                {/* Client Received */}
                <div style={{ backgroundColor: '#F0FDF4', padding: '14px', borderRadius: '10px', border: '1px solid #BBF7D0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#166534', fontWeight: '600', marginBottom: '6px' }}>
                    <span>↓ Client Se Receive (In)</span>
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#059669', marginBottom: '8px' }}>
                    ₹{dashStats.totalSales.toFixed(2)}
                  </div>
                  <div style={{ width: '100%', height: '7px', backgroundColor: '#DCFCE7', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: dashStats.totalSales > 0 ? '100%' : '0%', height: '100%', background: 'linear-gradient(90deg, #059669, #10B981)', borderRadius: '99px' }} />
                  </div>
                </div>

                {/* Party Paid */}
                <div style={{ backgroundColor: '#FFF1F2', padding: '14px', borderRadius: '10px', border: '1px solid #FECDD3' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#9F1239', fontWeight: '600', marginBottom: '6px' }}>
                    <span>↑ Party Ko Payment (Out)</span>
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#E11D48', marginBottom: '8px' }}>
                    ₹{dashStats.totalPurchases.toFixed(2)}
                  </div>
                  <div style={{ width: '100%', height: '7px', backgroundColor: '#FFE4E6', borderRadius: '99px', overflow: 'hidden' }}>
                    <div style={{ width: dashStats.totalPurchases > 0 ? '100%' : '0%', height: '100%', background: 'linear-gradient(90deg, #E11D48, #FB7185)', borderRadius: '99px' }} />
                  </div>
                </div>
              </div>
            </div>

            {/* 2 Separate Line Charts: Received & Send */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '20px',
                marginBottom: '20px',
              }}
            >
              {/* Chart 1: Client Received (In) */}
              <div
                style={{
                  backgroundColor: 'var(--card-bg)',
                  padding: '18px 20px',
                  borderRadius: '14px',
                  border: '1px solid var(--border-color)',
                  boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '13.5px', color: 'var(--primary-dark)', fontWeight: '700' }}>
                    📈 Client Received (In)
                  </h4>
                  <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#0284C7' }}>₹45,200</span>
                </div>

                <svg viewBox="0 0 320 140" style={{ width: '100%', height: '140px', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="recvAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {[25, 55, 85, 115].map((y, i) => (
                    <line key={i} x1="15" y1={y} x2="305" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" />
                  ))}
                  <polygon points="25,115 25,75 80,55 135,80 190,38 245,58 300,25 300,115" fill="url(#recvAreaGrad)" />
                  <polyline fill="none" stroke="#0284C7" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points="25,75 80,55 135,80 190,38 245,58 300,25" />
                  {[
                    { x: 25, y: 75, m: 'Jan' },
                    { x: 80, y: 55, m: 'Feb' },
                    { x: 135, y: 80, m: 'Mar' },
                    { x: 190, y: 38, m: 'Apr' },
                    { x: 245, y: 58, m: 'May' },
                    { x: 300, y: 25, m: 'Jun' },
                  ].map((pt) => (
                    <g key={pt.m}>
                      <circle cx={pt.x} cy={pt.y} r="3.8" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
                      <text x={pt.x} y="133" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">{pt.m}</text>
                    </g>
                  ))}
                </svg>
              </div>

              {/* Chart 2: Party Payment / Send (Out) */}
              <div
                style={{
                  backgroundColor: 'var(--card-bg)',
                  padding: '18px 20px',
                  borderRadius: '14px',
                  border: '1px solid var(--border-color)',
                  boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h4 style={{ margin: 0, fontSize: '13.5px', color: '#BE123C', fontWeight: '700' }}>
                    📉 Party Payment / Send (Out)
                  </h4>
                  <span style={{ fontSize: '11.5px', fontWeight: '600', color: '#E11D48' }}>₹18,500</span>
                </div>

                <svg viewBox="0 0 320 140" style={{ width: '100%', height: '140px', overflow: 'visible' }}>
                  <defs>
                    <linearGradient id="sendAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FB7185" stopOpacity="0.3" />
                      <stop offset="100%" stopColor="#FB7185" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  {[25, 55, 85, 115].map((y, i) => (
                    <line key={i} x1="15" y1={y} x2="305" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" strokeWidth="1" />
                  ))}
                  <polygon points="25,115 25,90 80,78 135,95 190,65 245,82 300,55 300,115" fill="url(#sendAreaGrad)" />
                  <polyline fill="none" stroke="#E11D48" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" points="25,90 80,78 135,95 190,65 245,82 300,55" />
                  {[
                    { x: 25, y: 90, m: 'Jan' },
                    { x: 80, y: 78, m: 'Feb' },
                    { x: 135, y: 95, m: 'Mar' },
                    { x: 190, y: 65, m: 'Apr' },
                    { x: 245, y: 82, m: 'May' },
                    { x: 300, y: 55, m: 'Jun' },
                  ].map((pt) => (
                    <g key={pt.m}>
                      <circle cx={pt.x} cy={pt.y} r="3.8" fill="#FFFFFF" stroke="#E11D48" strokeWidth="2.2" />
                      <text x={pt.x} y="133" textAnchor="middle" fill="#64748B" fontSize="10" fontWeight="600">{pt.m}</text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                gap: '20px',
              }}
            >
              <div style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid #BAE6FD', boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)' }}>
                <div style={{ fontSize: '26px', marginBottom: '8px' }}>👤</div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#111827' }}>Add Client / Party</h4>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '0 0 16px 0' }}>
                  Add customers & suppliers for Khata.
                </p>
                <button
                  onClick={() => setActiveTab('parties')}
                  style={{
                    background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
                    color: '#FFF',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  + Add Client
                </button>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid #BAE6FD', boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)' }}>
                <div style={{ fontSize: '26px', marginBottom: '8px' }}>📦</div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#111827' }}>Purchase Entry</h4>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '0 0 16px 0' }}>
                  Record supplier bills & add stock.
                </p>
                <button
                  onClick={() => setActiveTab('purchase')}
                  style={{
                    background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
                    color: '#FFF',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  + New Purchase
                </button>
              </div>

              <div style={{ backgroundColor: '#FFFFFF', padding: '20px', borderRadius: '14px', border: '1px solid #BAE6FD', boxShadow: '0 4px 15px rgba(2, 132, 199, 0.06)' }}>
                <div style={{ fontSize: '26px', marginBottom: '8px' }}>🧾</div>
                <h4 style={{ margin: '0 0 6px 0', fontSize: '16px', color: '#111827' }}>Quick Sale Invoice</h4>
                <p style={{ fontSize: '12.5px', color: '#6B7280', margin: '0 0 16px 0' }}>
                  Make a bill & send on WhatsApp.
                </p>
                <button
                  onClick={() => setActiveTab('billing')}
                  style={{
                    background: 'linear-gradient(135deg, #0284C7 0%, #38BDF8 100%)',
                    color: '#FFF',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  + Create Bill
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'register' && <Register onRegisterSuccess={() => setActiveTab('dashboard')} />}
        {activeTab === 'parties' && <PartyForm businessId={businessId} tableCols={appSettings.tableColumns.parties} onOpenSettings={() => openSettings('tables')} />}
        {activeTab === 'wa_connect' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(240px, 320px) 1fr', gap: '18px', alignItems: 'start' }}>
            <div className="form-card">
              <h4 className="form-card-title">👥 Customers / Parties</h4>
              <p className="form-summary-text" style={{ marginBottom: '10px' }}>
                Connected WhatsApp se aap in sabhi customers ko direct bill bhej sakte hain.
              </p>
              <button type="button" onClick={() => setActiveTab('parties')} className="btn-edit">
                View All Parties ➔
              </button>
            </div>

            <div className="form-card" style={{ textAlign: 'center', padding: '36px 24px' }}>
              <h4 className="form-card-title" style={{ fontSize: '16px' }}>💬 WhatsApp Connect</h4>
              <p className="form-summary-text" style={{ marginBottom: '18px' }}>
                {waConnected
                  ? `Your WhatsApp (+${connectedPhone}) is connected and ready to send bills.`
                  : 'Apne mobile se QR code scan karke WhatsApp connect karein.'}
              </p>
              <button onClick={() => setShowWhatsAppModal(true)} className="btn-primary-grad">
                {waConnected ? '✓ WhatsApp Connected (Manage)' : '📷 Scan WhatsApp QR Code'}
              </button>
            </div>
          </div>
        )}
        {activeTab === 'items' && <ItemForm businessId={businessId} />}
        {activeTab === 'purchase' && <PurchaseForm businessId={businessId} tableCols={appSettings.tableColumns.purchases} onOpenSettings={() => openSettings('tables')} />}
        {activeTab === 'billing' && <BillGenerate businessId={businessId} businessName={business?.business_name} tableCols={appSettings.tableColumns.invoices} onOpenSettings={() => openSettings('tables')} />}
        {['bank_accounts', 'cash_in_hand', 'cheques', 'loan_accounts'].includes(activeTab) && <CashBank businessId={businessId} />}
        {activeTab === 'reports' && <Reports businessId={businessId} />}
        {activeTab === 'settings' && <Settings initialSubTab={settingsSubTab} business={business} onSettingsSaved={setAppSettings} />}
        {[
          'vyapar_network',
          'estimate',
          'payment_in',
          'sale_order',
          'sale_return',
          'payment_out',
          'expenses',
          'purchase_order',
          'purchase_return',
          'google_profile',
          'marketing_tools',
          'wa_marketing',
          'online_store',
          'smart_ads',
          'sync_share',
          'auto_backup',
          'backup_pc',
          'restore_backup',
          'import_items',
          'barcode_gen',
          'export_items',
          'recycle_bin',
        ].includes(activeTab) && <SubMenuWorkspace tabId={activeTab} />}
      </main>

      <WhatsAppModal
        show={showWhatsAppModal}
        onHide={() => setShowWhatsAppModal(false)}
        qrCodeUrl={qrCodeUrl}
        status={waStatus}
        connectedPhone={connectedPhone}
        onStartScan={handleStartScan}
        onDisconnect={() => {
          setWaConnected(false);
          setWaStatus('IDLE');
        }}
      />
    </div>
  );
}

export default Home;