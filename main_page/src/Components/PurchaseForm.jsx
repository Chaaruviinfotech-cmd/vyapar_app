import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import '../assets/mediaQuery/formsMedia.css';
import { useDispatch } from 'react-redux';
import { fetchPurchasesAction, addPurchaseAction } from '../Services/Actions/purchaseActions';

function PurchaseForm({ businessId }) {
  const dispatch = useDispatch();
  const [purchase, setPurchase] = useState({
    supplierName: '',
    billNo: 'PUR-001',
    itemName: '',
    qty: 1,
    rate: 0,
    gstPercent: 18,
  });
  const [purchaseList, setPurchaseList] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchPurchases = async () => {
    if (!businessId) return;
    try {
      const formdata = new FormData();
      formdata.append('businessId', businessId);
      const data = await dispatch(fetchPurchasesAction(formdata));
      if (data?.success) setPurchaseList(data.purchases);
    } catch (err) {
      console.error('Failed to fetch purchases:', err);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, [businessId]);

  const subtotal = purchase.qty * purchase.rate;
  const taxAmount = (subtotal * purchase.gstPercent) / 100;
  const grandTotal = subtotal + taxAmount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (purchase.supplierName.trim().length < 2) return setError('Please enter Supplier Name.');
    if (purchase.qty <= 0 || purchase.rate <= 0) return setError('Quantity and Rate must be greater than 0.');

    setLoading(true);
    try {
      const data = await dispatch(addPurchaseAction({ businessId, ...purchase, grandTotal }));
      if (!data?.success) {
        setError(data?.message || 'Failed to save purchase.');
      } else {
        setSuccessMsg(`Purchase (${purchase.billNo}) saved! Total: ₹${grandTotal.toFixed(2)}`);
        fetchPurchases();
        setPurchase({ supplierName: '', billNo: `PUR-${Math.floor(100 + Math.random() * 900)}`, itemName: '', qty: 1, rate: 0, gstPercent: 18 });
      }
    } catch (err) {
      setError('Server error: Failed to save purchase.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-stack">
      <div className="form-card">
        <h4 className="form-card-title">📦 Purchase Entry (Stock Inward)</h4>

        {error && <div className="alert-error">⚠️ {error}</div>}
        {successMsg && <div className="alert-success">✓ {successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="form-grid-auto">
            <div>
              <label className="form-label">Supplier Name *</label>
              <input type="text" className="form-input" placeholder="e.g. Metro Wholesale" value={purchase.supplierName} onChange={(e) => setPurchase({ ...purchase, supplierName: e.target.value })} required />
            </div>
            <div>
              <label className="form-label">Bill No</label>
              <input type="text" className="form-input" value={purchase.billNo} onChange={(e) => setPurchase({ ...purchase, billNo: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Item Name *</label>
              <input type="text" className="form-input" placeholder="Product Name" value={purchase.itemName} onChange={(e) => setPurchase({ ...purchase, itemName: e.target.value })} required />
            </div>
            <div>
              <label className="form-label">Qty</label>
              <input type="number" className="form-input" min="1" value={purchase.qty} onChange={(e) => setPurchase({ ...purchase, qty: Number(e.target.value) })} />
            </div>
            <div>
              <label className="form-label">Rate (₹)</label>
              <input type="number" className="form-input" min="0" value={purchase.rate} onChange={(e) => setPurchase({ ...purchase, rate: Number(e.target.value) })} />
            </div>
            <div>
              <label className="form-label">GST %</label>
              <select className="form-input" value={purchase.gstPercent} onChange={(e) => setPurchase({ ...purchase, gstPercent: Number(e.target.value) })}>
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>
          </div>

          <div className="form-footer-row">
            <div className="form-summary-text">
              Subtotal: ₹{subtotal.toFixed(2)} | GST: ₹{taxAmount.toFixed(2)} |{' '}
              <span className="form-summary-total">Total: ₹{grandTotal.toFixed(2)}</span>
            </div>
            <button type="submit" disabled={loading} className="btn-primary-grad">
              {loading ? 'Saving...' : '+ Save Purchase'}
            </button>
          </div>
        </form>
      </div>

      <div className="form-card table-wrap">
        <h4 className="form-card-title">📋 Recent Purchases ({purchaseList.length})</h4>
        <table className="vyapar-table">
          <thead>
            <tr>
              <th>Bill No</th>
              <th>Supplier</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>GST %</th>
              <th>Total Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {purchaseList.length === 0 ? (
              <tr><td colSpan="8" className="table-empty-cell">No purchases added yet.</td></tr>
            ) : (
              purchaseList.map((p) => (
                <tr key={p.id}>
                  <td className="td-bold">{p.bill_no}</td>
                  <td>{p.supplier_name}</td>
                  <td>{p.item_name}</td>
                  <td>{p.qty}</td>
                  <td>₹{p.rate}</td>
                  <td>{p.gst_percent}%</td>
                  <td className="td-total">₹{Number(p.total_amount || 0).toFixed(2)}</td>
                  <td>
                    <button
                      onClick={async () => {
                        if (!window.confirm('Delete this purchase?')) return;
                        await fetch(`http://localhost:5001/api/purchases/${p.id}`, { method: 'DELETE' });
                        fetchPurchases();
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

export default PurchaseForm;
