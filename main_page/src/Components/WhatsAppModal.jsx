import React, { useState } from 'react';

/**
 * WhatsAppModal - Ready UI Component for QR Scan & Connection
 * 
 * Props (Optional):
 * - show: boolean
 * - onHide: () => void
 * - qrCodeUrl: string (Base64 or image url from backend socket)
 * - status: 'IDLE' | 'LOADING' | 'SCANNING' | 'CONNECTED' | 'ERROR'
 * - connectedPhone: string (e.g. "919876543210")
 * - onStartScan: () => void (Trigger to call backend /api/whatsapp/connect)
 * - onDisconnect: () => void (Trigger to logout session)
 */
function WhatsAppModal({
  show = true,
  onHide = () => {},
  qrCodeUrl = null,
  status: initialStatus = 'IDLE',
  connectedPhone = '919876543210',
  onStartScan = () => {},
  onDisconnect = () => {},
}) {
  // Demo interactive state so you can preview all UI states easily
  const [demoStatus, setDemoStatus] = useState(initialStatus);

  // Active status is either from props or internal demo switcher
  const currentStatus = initialStatus !== 'IDLE' ? initialStatus : demoStatus;

  if (!show) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '16px',
      }}
      onClick={onHide}
    >
      {/* Modal Box */}
      <div
        style={{
          width: '100%',
          maxWidth: '540px',
          backgroundColor: '#1E1E1E',
          borderRadius: '16px',
          border: '1px solid #333333',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
          color: '#FFFFFF',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          transition: 'all 0.3s ease',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #2C2C2C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #1A1A1A 0%, #242424 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {/* WhatsApp Logo Badge */}
            <div
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: 'rgba(37, 211, 102, 0.15)',
                border: '1px solid rgba(37, 211, 102, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#25D366',
                fontWeight: 'bold',
                fontSize: '20px',
              }}
            >
              💬
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>
                WhatsApp Billing Integration
              </h4>
              <p style={{ margin: 0, fontSize: '12px', color: '#888888' }}>
                Scan QR to send automatic invoices to customers
              </p>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={onHide}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#888888',
              fontSize: '22px',
              cursor: 'pointer',
              lineHeight: 1,
              padding: '4px 8px',
              borderRadius: '6px',
            }}
            title="Close"
          >
            ✕
          </button>
        </div>

        {/* Body Content */}
        <div style={{ padding: '24px' }}>
          {/* STATE 1: IDLE / NOT CONNECTED */}
          {currentStatus === 'IDLE' && (
            <div style={{ textAlign: 'center', padding: '16px 8px' }}>
              <div
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  backgroundColor: '#252525',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  margin: '0 auto 16px',
                  border: '1px solid #333333',
                }}
              >
                📱
              </div>
              <h5 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>
                WhatsApp is not connected yet
              </h5>
              <p
                style={{
                  color: '#9E9E9E',
                  fontSize: '13px',
                  lineHeight: '1.5',
                  maxWidth: '380px',
                  margin: '0 auto 20px',
                }}
              >
                Connect your business WhatsApp number to instantly share PDF invoices,
                payment reminders, and order receipts with your customers.
              </p>

              <button
                onClick={() => {
                  setDemoStatus('SCANNING');
                  onStartScan();
                }}
                style={{
                  background: 'linear-gradient(135deg, #25D366 0%, #128C7E 100%)',
                  color: '#FFFFFF',
                  fontWeight: '600',
                  fontSize: '14px',
                  padding: '12px 28px',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(37, 211, 102, 0.3)',
                  transition: 'all 0.2s',
                }}
              >
                Generate WhatsApp QR Code
              </button>
            </div>
          )}

          {/* STATE 2: LOADING */}
          {currentStatus === 'LOADING' && (
            <div style={{ textAlign: 'center', padding: '40px 10px' }}>
              <div
                style={{
                  display: 'inline-block',
                  width: '45px',
                  height: '45px',
                  border: '3px solid #333',
                  borderTop: '3px solid #25D366',
                  borderRadius: '50%',
                  animation: 'spin 1s linear infinite',
                  marginBottom: '16px',
                }}
              />
              <h5 style={{ margin: '0 0 6px 0', fontSize: '15px' }}>
                Connecting to WhatsApp Client...
              </h5>
              <p style={{ color: '#888', fontSize: '13px', margin: 0 }}>
                Generating dynamic QR code. Please wait a moment.
              </p>
            </div>
          )}

          {/* STATE 3: SCANNING (QR Display) */}
          {currentStatus === 'SCANNING' && (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(210px, 230px) 1fr',
                  gap: '24px',
                  alignItems: 'center',
                }}
              >
                {/* QR Box */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    padding: '14px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '1px solid #E0E0E0',
                  }}
                >
                  {qrCodeUrl ? (
                    <img
                      src={qrCodeUrl}
                      alt="WhatsApp QR Code"
                      style={{ width: '100%', height: 'auto', display: 'block' }}
                    />
                  ) : (
                    /* Mock QR Placeholder for UI Preview */
                    <div
                      style={{
                        width: '190px',
                        height: '190px',
                        backgroundColor: '#F8F9FA',
                        border: '2px dashed #000000',
                        borderRadius: '8px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#111111',
                        padding: '10px',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '36px', marginBottom: '8px' }}>🏁</div>
                      <span style={{ fontSize: '11px', fontWeight: 'bold' }}>
                        QR Code Container
                      </span>
                      <span style={{ fontSize: '10px', color: '#666' }}>
                        (Ready for backend QR image)
                      </span>
                    </div>
                  )}

                  <div
                    style={{
                      marginTop: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '11px',
                      color: '#444444',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: '#25D366',
                        display: 'inline-block',
                      }}
                    />
                    Live Session Active
                  </div>
                </div>

                {/* Instructions */}
                <div>
                  <h6
                    style={{
                      margin: '0 0 12px 0',
                      fontSize: '14px',
                      color: '#FFFFFF',
                      fontWeight: '600',
                    }}
                  >
                    Follow these simple steps:
                  </h6>
                  <ol
                    style={{
                      margin: 0,
                      paddingLeft: '18px',
                      fontSize: '12.5px',
                      color: '#B0B0B0',
                      lineHeight: '1.7',
                    }}
                  >
                    <li>Open <b>WhatsApp</b> on your mobile phone</li>
                    <li>Tap <b>Menu (⋮)</b> or <b>Settings (⚙)</b></li>
                    <li>
                      Select <b>Linked Devices</b>
                    </li>
                    <li>
                      Tap <b>Link a Device</b> and point camera here
                    </li>
                  </ol>

                  {/* Demo test button to simulate successful connection */}
                  <div style={{ marginTop: '16px' }}>
                    <button
                      onClick={() => setDemoStatus('CONNECTED')}
                      style={{
                        background: '#2A2A2A',
                        color: '#25D366',
                        border: '1px solid #3A3A3A',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      Simulate "Connected" Status
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STATE 4: CONNECTED */}
          {currentStatus === 'CONNECTED' && (
            <div
              style={{
                backgroundColor: 'rgba(37, 211, 102, 0.08)',
                border: '1px solid rgba(37, 211, 102, 0.3)',
                borderRadius: '12px',
                padding: '20px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: 'rgba(37, 211, 102, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px',
                  color: '#25D366',
                  margin: '0 auto 12px',
                }}
              >
                ✓
              </div>
              <h5 style={{ margin: '0 0 4px 0', color: '#25D366', fontSize: '16px' }}>
                WhatsApp Connected Successfully!
              </h5>
              <p style={{ margin: '0 0 16px 0', fontSize: '13px', color: '#CCCCCC' }}>
                Active Number: <b>+{connectedPhone}</b>
              </p>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '12px',
                  marginTop: '16px',
                }}
              >
                <button
                  onClick={onHide}
                  style={{
                    backgroundColor: '#25D366',
                    color: '#000000',
                    border: 'none',
                    fontWeight: '600',
                    padding: '8px 20px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Done
                </button>
                <button
                  onClick={() => {
                    setDemoStatus('IDLE');
                    onDisconnect();
                  }}
                  style={{
                    backgroundColor: 'transparent',
                    color: '#EF4444',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    padding: '8px 16px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    cursor: 'pointer',
                  }}
                >
                  Disconnect Number
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div
          style={{
            padding: '12px 24px',
            backgroundColor: '#161616',
            borderTop: '1px solid #282828',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11.5px',
            color: '#777777',
          }}
        >
          <span>🔒 End-to-end encrypted session via WhatsApp Web</span>
          <span>Status: <b>{currentStatus}</b></span>
        </div>
      </div>

      {/* Global CSS spinner keyframe */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export default WhatsAppModal;
