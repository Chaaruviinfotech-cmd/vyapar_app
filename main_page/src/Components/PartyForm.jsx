import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import '../assets/mediaQuery/formsMedia.css';
import { useDispatch } from 'react-redux';
import { fatchPartiesAction, savePartyAction, deletePartyAction } from '../Services/Actions/partiesActions';

function PartyForm({ businessId }) {
  const dispatch = useDispatch();

  const [party, setParty] = useState({
    name: '',
    type: 'CUSTOMER',
    phone: '',
    gstin: '',
    openingBalance: '0',
  });

  const [partiesList, setPartiesList] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchParties = async () => {
    if (!businessId) return;
    try {
      const formdata = new FormData();
      formdata.append('businessId', businessId);
      const data = await dispatch(fatchPartiesAction(formdata));
      if (data?.success) setPartiesList(data.parties);
    } catch (err) {
      console.error('Failed to fetch parties:', err);
    }
  };

  useEffect(() => {
    fetchParties();
  }, [businessId]);

  const handleEdit = (p) => {
    setEditingId(p.id);
    setParty({
      name: p.partis_name,
      type: p.type,
      phone: p.mobile_number,
      gstin: p.gstin || '',
      openingBalance: String(p.opening_balance || 0),
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this party?')) return;
    await dispatch(deletePartyAction(id));
    fetchParties();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (party.name.trim().length < 2) return setError('Party Name must be at least 2 characters.');
    if (!/^\d{10}$/.test(party.phone.trim())) return setError('Please enter a valid 10-digit phone number.');

    setLoading(true);
    const data = await dispatch(
      savePartyAction(
        {
          businessId,
          name: party.name.trim(),
          type: party.type,
          phone: party.phone.trim(),
          gstin: party.gstin.trim().toUpperCase(),
          openingBalance: Number(party.openingBalance) || 0,
        },
        editingId
      )
    );
    setLoading(false);

    if (!data?.success) {
      setError(data?.message || 'Failed to save party.');
    } else {
      setEditingId(null);
      setParty({ name: '', type: 'CUSTOMER', phone: '', gstin: '', openingBalance: '0' });
      fetchParties();
    }
  };

  return (
    <div className="form-stack">
      <div className="form-card">
        <h4 className="form-card-title">
          {editingId ? '✏️ Edit Client / Party' : '👤 Add New Client / Party'}
        </h4>

        {error && <div className="alert-error">⚠️ {error}</div>}

        <form onSubmit={handleSubmit} className="form-grid-auto">
          <div>
            <label className="form-label">Party Name *</label>
            <input type="text" className="form-input" placeholder="Name" value={party.name} onChange={(e) => setParty({ ...party, name: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Type</label>
            <select className="form-input" value={party.type} onChange={(e) => setParty({ ...party, type: e.target.value })}>
              <option value="CUSTOMER">Customer</option>
              <option value="SUPPLIER">Supplier</option>
            </select>
          </div>
          <div>
            <label className="form-label">Phone *</label>
            <input type="tel" className="form-input" maxLength={10} placeholder="10-digit" value={party.phone} onChange={(e) => setParty({ ...party, phone: e.target.value.replace(/\D/g, '') })} required />
          </div>
          <div>
            <label className="form-label">GSTIN</label>
            <input type="text" className="form-input form-input-uppercase" maxLength={15} placeholder="Optional" value={party.gstin} onChange={(e) => setParty({ ...party, gstin: e.target.value })} />
          </div>
          <div>
            <label className="form-label">Balance (₹)</label>
            <input type="tel" className="form-input" value={party.openingBalance} onChange={(e) => setParty({ ...party, openingBalance: e.target.value })} />
          </div>
          <button type="submit" disabled={loading} className="btn-primary-grad">
            {loading ? 'Saving...' : editingId ? 'Update Party' : '+ Save Party'}
          </button>
        </form>
      </div>

      <div className="form-card table-wrap">
        <h4 className="form-card-title">📋 Saved Parties List ({partiesList.length})</h4>
        <table className="vyapar-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Party Name</th>
              <th>Type</th>
              <th>WhatsApp / Phone</th>
              <th>GSTIN</th>
              <th>Opening Balance</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {partiesList.length === 0 ? (
              <tr><td colSpan="7" className="table-empty-cell">No parties added yet.</td></tr>
            ) : (
              partiesList.map((p, idx) => (
                <tr key={p.id}>
                  <td>{idx + 1}</td>
                  <td className="td-bold">{p.partis_name}</td>
                  <td>{p.type}</td>
                  <td>{p.mobile_number}</td>
                  <td>{p.gstin || '-'}</td>
                  <td className={p.type === 'CUSTOMER' ? 'td-customer' : 'td-supplier'}>
                    ₹{Number(p.opening_balance || 0).toFixed(2)}
                  </td>
                  <td>
                    <button onClick={() => handleEdit(p)} className="btn-edit">Edit</button>
                    <button onClick={() => handleDelete(p.id)} className="btn-delete">Delete</button>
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

export default PartyForm;
