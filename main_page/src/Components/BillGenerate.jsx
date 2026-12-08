import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import '../assets/mediaQuery/formsMedia.css';
import { useDispatch } from 'react-redux';
import { fetchInvoicesAction, createInvoiceAction } from '../Services/Actions/invoiceActions';
import { fetchItemsAction } from '../Services/Actions/itemActions';
import { fatchPartiesAction } from '../Services/Actions/partiesActions';

const API_BASE = 'http://localhost:5001/api';

function BillGenerate({ businessId, businessName = 'Our Store', tableCols = { invoiceNo: true, customer: true, phone: true, subtotal: true, tax: true, grandTotal: true, waStatus: true }, onOpenSettings = () => {} }) {
  const dispatch = useDispatch();
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('INV-1001');
  const [itemsMaster, setItemsMaster] = useState([]);
  const [partiesMaster, setPartiesMaster] = useState([]);
  const [items, setItems] = useState([{ name: '', qty: 1, price: 0, gst: 18 }]);
  const [billsList, setBillsList] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchBills = async () => {
    if (!businessId) return;
    try {
      const formdata = new FormData();
      formdata.append('businessId', businessId);
      const data = await dispatch(fetchInvoicesAction(formdata));
      if (data?.success) setBillsList(data.invoices);
    } catch (err) {
      console.error('Failed to fetch invoices:', err);
    }
  };

  useEffect(() => {
    fetchBills();
    if (businessId) {
      dispatch(fetchItemsAction(businessId)).then((data) => {
        if (data?.success) setItemsMaster(data.items);
      });
      const fd = new FormData();
      fd.append('businessId', businessId);
      dispatch(fatchPartiesAction(fd)).then((data) => {
        if (data?.success) setPartiesMaster(data.parties);
      });
    }
    window.addEventListener('offline_data_synced', fetchBills);
    return () => window.removeEventListener('offline_data_synced', fetchBills);
  }, [businessId]);

  const addItemRow = () => {
    setItems([...items, { name: '', qty: 1, price: 0, gst: 18 }]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const subtotal = items.reduce((sum, item) => sum + item.qty * item.price, 0);
  const totalTax = items.reduce((sum, item) => sum + (item.qty * item.price * item.gst) / 100, 0);
  const grandTotal = subtotal + totalTax;

  const handleSaveAndSend = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (customerName.trim().length < 2) return setError('Please enter Customer Name.');
    if (!/^\d{10}$/.test(customerPhone.trim())) return setError('Please enter a valid 10-digit Customer WhatsApp number.');
    if (grandTotal <= 0) return setError('Bill amount must be greater than 0.');

    setLoading(true);
    try {
      const data = await dispatch(
        createInvoiceAction({
          businessId,
          invoiceNo,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          subtotal,
          totalTax,
          grandTotal,
          items,
        })
      );

      if (!data?.success) {
        setError(data?.message || 'Failed to save bill.');
      } else {
        const itemsText = items.map((it, i) => `${i + 1}. ${it.name} (${it.qty} x ₹${it.price})`).join('\n');
        const billMessage = `*🏢 ${businessName || 'Our Store'}*\n\n🙏 *Namaste ${customerName.trim()}!*\n\nYour bill has been generated:\n*Invoice No:* ${invoiceNo}\n\n*Items:*\n${itemsText}\n\n*Subtotal:* ₹${subtotal.toFixed(2)}\n*Tax (GST):* ₹${totalTax.toFixed(2)}\n*Grand Total:* ₹${grandTotal.toFixed(2)}\n\nThank you!`;

        const waRes = await fetch(`${API_BASE}/send-message`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ businessId, phone: customerPhone.trim(), message: billMessage }),
        });
        const waData = await waRes.json();

        fetchBills();

        if (!waRes.ok || !waData.success) {
          setSuccessMsg(`Bill ${invoiceNo} saved! (WhatsApp Warning: ${waData.message || 'WhatsApp not connected'})`);
        } else {
          setSuccessMsg(`Bill ${invoiceNo} (₹${grandTotal.toFixed(2)}) saved and sent on WhatsApp! ✓`);
        }

        setInvoiceNo(`INV-${Math.floor(1000 + Math.random() * 9000)}`);
        setCustomerName('');
        setCustomerPhone('');
      }
    } catch (err) {
      setError('Server error: Failed to save bill.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-stack">
      <div className="form-card">
        <div className="form-header-row">
          <h4 className="form-card-title">🧾 Generate Sale Bill (GST Invoice)</h4>
          <span className="invoice-badge">Invoice: {invoiceNo}</span>
        </div>

        {error && <div className="alert-error">⚠️ {error}</div>}
        {successMsg && <div className="alert-success">✓ {successMsg}</div>}

        <form onSubmit={handleSaveAndSend}>
          <div className="form-grid-auto">
            <div>
              <label className="form-label">Customer Name *</label>
              <select
                className="form-input"
                value={customerName}
                onChange={(e) => {
                  const name = e.target.value;
                  setCustomerName(name);
                  const found = partiesMaster.find((p) => p.partis_name === name);
                  if (found && found.phone) setCustomerPhone(found.phone);
                }}
                required
              >
                <option value="">-- Select Customer --</option>
                {partiesMaster.map((p) => (
                  <option key={p.party_id} value={p.party_id}>
                    {p.partis_name} ({p.mobile_number})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="form-label">Customer WhatsApp *</label>
              <input type="tel" className="form-input" maxLength={10} placeholder="10-digit number" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value.replace(/\D/g, ''))} required />
            </div>
            <div>
              <label className="form-label">Invoice Number</label>
              <input type="text" className="form-input" value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} />
            </div>
          </div>

          <div className="bill-items-header">
            <span>Item Name</span>
            <span>Qty</span>
            <span>Rate (₹)</span>
            <span>GST %</span>
          </div>

          {items.map((item, idx) => (
            <div key={idx} className="bill-items-row">
              <select
                className="form-input"
                value={item.name}
                onChange={(e) => {
                  const selectedName = e.target.value;
                  const found = itemsMaster.find((m) => m.name === selectedName);
                  const updated = [...items];
                  updated[idx].name = selectedName;
                  if (found) {
                    updated[idx].price = Number(found.sale_price || 0);
                    updated[idx].gst = Number(found.tax_rate ?? 18);
                  }
                  setItems(updated);
                }}
                required
              >
                <option value="">-- Select Item --</option>
                {itemsMaster.map((m) => (
                  <option key={m.id} value={m.name}>
                    {m.name} ({m.current_stock} {m.unit})
                  </option>
                ))}
              </select>
              <input type="number" className="form-input" min="1" value={item.qty} onChange={(e) => updateItem(idx, 'qty', Number(e.target.value))} />
              <input type="number" className="form-input" min="0" value={item.price} onChange={(e) => updateItem(idx, 'price', Number(e.target.value))} />
              <select className="form-input" value={item.gst} onChange={(e) => updateItem(idx, 'gst', Number(e.target.value))}>
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>
          ))}

          <button type="button" onClick={addItemRow} className="btn-add-item">
            + Add Another Item
          </button>

          <div className="form-footer-row">
            <div className="form-summary-text">
              Subtotal: ₹{subtotal.toFixed(2)} | Tax: ₹{totalTax.toFixed(2)} |{' '}
              <span className="form-summary-total">Grand Total: ₹{grandTotal.toFixed(2)}</span>
            </div>

            <button type="submit" disabled={loading} className="btn-primary-grad">
              {loading ? 'Saving...' : '💬 Save & Send on WhatsApp'}
            </button>
          </div>
        </form>
      </div>

      <div className="form-card table-wrap">
        <div className="form-header-row">
          <h4 className="form-card-title">📋 Generated Bills ({billsList.length})</h4>
          <button type="button" onClick={onOpenSettings} className="btn-edit" title="Customize Table Columns">
            ⚙️ Columns
          </button>
        </div>
        <table className="vyapar-table">
          <thead>
            <tr>
              {tableCols.invoiceNo && <th>Invoice No</th>}
              {tableCols.customer && <th>Customer</th>}
              {tableCols.phone && <th>WhatsApp</th>}
              {tableCols.subtotal && <th>Subtotal</th>}
              {tableCols.tax && <th>Tax</th>}
              {tableCols.grandTotal && <th>Grand Total</th>}
              {tableCols.waStatus && <th>WA Status</th>}
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {billsList.length === 0 ? (
              <tr><td colSpan="8" className="table-empty-cell">No bills generated yet.</td></tr>
            ) : (
              billsList.map((b) => (
                <tr key={b.id}>
                  {tableCols.invoiceNo && <td className="td-bold">{b.invoice_no}</td>}
                  {tableCols.customer && <td>{b.customer_name}</td>}
                  {tableCols.phone && <td>{b.customer_phone}</td>}
                  {tableCols.subtotal && <td>₹{Number(b.subtotal || 0).toFixed(2)}</td>}
                  {tableCols.tax && <td>₹{Number(b.tax_amount || 0).toFixed(2)}</td>}
                  {tableCols.grandTotal && <td className="td-total">₹{Number(b.grand_total || 0).toFixed(2)}</td>}
                  {tableCols.waStatus && <td className="td-customer">Saved ✓</td>}
                  <td>
                    <button
                      onClick={async () => {
                        if (!window.confirm('Delete this invoice?')) return;
                        await fetch(`http://localhost:5001/api/invoices/${b.id}`, { method: 'DELETE' });
                        fetchBills();
                      }}
                      className="btn-delete"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BillGenerate;
