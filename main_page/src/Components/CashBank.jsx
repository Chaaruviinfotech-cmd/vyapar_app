import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import '../assets/mediaQuery/formsMedia.css';
import { useDispatch } from 'react-redux';
import { fetchBankAccountsAction, addBankAccountAction, deleteBankAccountAction } from '../Services/Actions/cashBankActions';

function CashBank({ businessId }) {
  const dispatch = useDispatch();
  const [account, setAccount] = useState({
    accountName: '',
    accountType: 'BANK',
    openingBalance: '0',
    accountNumber: '',
    ifscCode: '',
  });
  const [accountsList, setAccountsList] = useState([]);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchAccounts = async () => {
    if (!businessId) return;
    const data = await dispatch(fetchBankAccountsAction(businessId));
    if (data?.success) setAccountsList(data.accounts);
  };

  useEffect(() => {
    fetchAccounts();
  }, [businessId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (account.accountName.trim().length < 2) return setError('Account Name is required.');

    setLoading(true);
    const data = await dispatch(addBankAccountAction({ businessId, ...account, openingBalance: Number(account.openingBalance) || 0 }));
    setLoading(false);

    if (!data?.success) {
      setError(data?.message || 'Failed to save account.');
    } else {
      setSuccessMsg('Account saved successfully! ✓');
      setAccount({ accountName: '', accountType: 'BANK', openingBalance: '0', accountNumber: '', ifscCode: '' });
      fetchAccounts();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account?')) return;
    await dispatch(deleteBankAccountAction(id));
    fetchAccounts();
  };

  return (
    <div className="form-stack">
      <div className="form-card">
        <h4 className="form-card-title">🏦 Cash & Bank Accounts</h4>
        {error && <div className="alert-error">⚠️ {error}</div>}
        {successMsg && <div className="alert-success">{successMsg}</div>}

        <form onSubmit={handleSubmit} className="form-grid-auto">
          <div>
            <label className="form-label">Account / Bank Name *</label>
            <input type="text" className="form-input" placeholder="e.g. HDFC Bank / Cash" value={account.accountName} onChange={(e) => setAccount({ ...account, accountName: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Type</label>
            <select className="form-input" value={account.accountType} onChange={(e) => setAccount({ ...account, accountType: e.target.value })}>
              <option value="BANK">Bank Account</option>
              <option value="CASH">Cash In Hand</option>
              <option value="LOAN">Loan Account</option>
            </select>
          </div>
          <div>
            <label className="form-label">Opening Balance (₹)</label>
            <input type="number" className="form-input" value={account.openingBalance} onChange={(e) => setAccount({ ...account, openingBalance: e.target.value })} />
          </div>
          <div>
            <label className="form-label">Account No (Optional)</label>
            <input type="text" className="form-input" placeholder="A/C Number" value={account.accountNumber} onChange={(e) => setAccount({ ...account, accountNumber: e.target.value })} />
          </div>
          <div>
            <label className="form-label">IFSC Code</label>
            <input type="text" className="form-input form-input-uppercase" placeholder="IFSC" value={account.ifscCode} onChange={(e) => setAccount({ ...account, ifscCode: e.target.value })} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary-grad">
            {loading ? 'Saving...' : '+ Add Account'}
          </button>
        </form>
      </div>

      <div className="form-card table-wrap">
        <h4 className="form-card-title">📋 Saved Accounts ({accountsList.length})</h4>
        <table className="vyapar-table">
          <thead>
            <tr>
              <th>Account Name</th>
              <th>Type</th>
              <th>Account No</th>
              <th>IFSC</th>
              <th>Balance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {accountsList.length === 0 ? (
              <tr><td colSpan="6" className="table-empty-cell">No bank/cash accounts added yet.</td></tr>
            ) : (
              accountsList.map((a) => (
                <tr key={a.id}>
                  <td className="td-bold">{a.account_name}</td>
                  <td>{a.account_type}</td>
                  <td>{a.account_number || '-'}</td>
                  <td>{a.ifsc_code || '-'}</td>
                  <td className="td-total">₹{Number(a.opening_balance || 0).toFixed(2)}</td>
                  <td>
                    <button onClick={() => handleDelete(a.id)} className="btn-delete">Delete</button>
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

export default CashBank;
