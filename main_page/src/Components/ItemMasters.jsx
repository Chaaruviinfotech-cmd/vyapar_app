import React, { useState } from 'react';
import '../assets/css/forms.css';

function ItemMasters({ tabType }) {
  // Services Master State
  const [service, setService] = useState({ name: '', sacCode: '', price: '', gst: 18 });
  const [servicesList, setServicesList] = useState([]);

  // Category Master State
  const [category, setCategory] = useState({ name: '', description: '' });
  const [categoriesList, setCategoriesList] = useState([]);

  // Units Master State
  const [unit, setUnit] = useState({ name: '', shortName: '' });
  const [unitsList, setUnitsList] = useState([]);

  if (tabType === 'SERVICES') {
    return (
      <div className="form-stack">
        <div className="form-card">
          <h4 className="form-card-title">🛠️ Add New Service</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!service.name.trim()) return;
              setServicesList([{ id: Date.now(), ...service, price: Number(service.price || 0) }, ...servicesList]);
              setService({ name: '', sacCode: '', price: '', gst: 18 });
            }}
            className="form-grid-auto"
          >
            <div>
              <label className="form-label">Service Name *</label>
              <input type="text" className="form-input" placeholder="e.g. Repairing" value={service.name} onChange={(e) => setService({ ...service, name: e.target.value })} required />
            </div>
            <div>
              <label className="form-label">SAC / HSN Code</label>
              <input type="text" className="form-input" placeholder="e.g. 9987" value={service.sacCode} onChange={(e) => setService({ ...service, sacCode: e.target.value })} />
            </div>
            <div>
              <label className="form-label">Service Charge (₹)</label>
              <input type="number" className="form-input" placeholder="0.00" value={service.price} onChange={(e) => setService({ ...service, price: e.target.value })} />
            </div>
            <div>
              <label className="form-label">GST %</label>
              <select className="form-input" value={service.gst} onChange={(e) => setService({ ...service, gst: Number(e.target.value) })}>
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
              </select>
            </div>
            <button type="submit" className="btn-primary-grad">+ Save Service</button>
          </form>
        </div>

        <div className="form-card table-wrap">
          <h4 className="form-card-title">📋 Services Master List ({servicesList.length})</h4>
          <table className="vyapar-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Service Name</th>
                <th>SAC Code</th>
                <th>Charge (₹)</th>
                <th>GST %</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {servicesList.map((s, i) => (
                <tr key={s.id}>
                  <td>{i + 1}</td>
                  <td className="td-bold">{s.name}</td>
                  <td>{s.sacCode || '-'}</td>
                  <td className="td-total">₹{Number(s.price).toFixed(2)}</td>
                  <td>{s.gst}%</td>
                  <td>
                    <button onClick={() => setServicesList(servicesList.filter((x) => x.id !== s.id))} className="btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (tabType === 'CATEGORY') {
    return (
      <div className="form-stack">
        <div className="form-card">
          <h4 className="form-card-title">🏷️ Add New Category</h4>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!category.name.trim()) return;
              setCategoriesList([{ id: Date.now(), ...category }, ...categoriesList]);
              setCategory({ name: '', description: '' });
            }}
            className="form-grid-auto"
          >
            <div>
              <label className="form-label">Category Name *</label>
              <input type="text" className="form-input" placeholder="e.g. Groceries" value={category.name} onChange={(e) => setCategory({ ...category, name: e.target.value })} required />
            </div>
            <div>
              <label className="form-label">Description</label>
              <input type="text" className="form-input" placeholder="Short description" value={category.description} onChange={(e) => setCategory({ ...category, description: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary-grad">+ Save Category</button>
          </form>
        </div>

        <div className="form-card table-wrap">
          <h4 className="form-card-title">📋 Category Master List ({categoriesList.length})</h4>
          <table className="vyapar-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category Name</th>
                <th>Description</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categoriesList.map((c, i) => (
                <tr key={c.id}>
                  <td>{i + 1}</td>
                  <td className="td-bold">{c.name}</td>
                  <td>{c.description || '-'}</td>
                  <td>
                    <button onClick={() => setCategoriesList(categoriesList.filter((x) => x.id !== c.id))} className="btn-delete">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div className="form-stack">
      <div className="form-card">
        <h4 className="form-card-title">⚖️ Add New Unit</h4>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!unit.name.trim() || !unit.shortName.trim()) return;
            setUnitsList([{ id: Date.now(), name: unit.name.trim(), shortName: unit.shortName.trim().toUpperCase() }, ...unitsList]);
            setUnit({ name: '', shortName: '' });
          }}
          className="form-grid-auto"
        >
          <div>
            <label className="form-label">Unit Full Name *</label>
            <input type="text" className="form-input" placeholder="e.g. Liters" value={unit.name} onChange={(e) => setUnit({ ...unit, name: e.target.value })} required />
          </div>
          <div>
            <label className="form-label">Short Name *</label>
            <input type="text" className="form-input" placeholder="e.g. LTR" value={unit.shortName} onChange={(e) => setUnit({ ...unit, shortName: e.target.value })} required />
          </div>
          <button type="submit" className="btn-primary-grad">+ Save Unit</button>
        </form>
      </div>

      <div className="form-card table-wrap">
        <h4 className="form-card-title">📋 Units Master List ({unitsList.length})</h4>
        <table className="vyapar-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Unit Name</th>
              <th>Short Name</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {unitsList.map((u, i) => (
              <tr key={u.id}>
                <td>{i + 1}</td>
                <td className="td-bold">{u.name}</td>
                <td className="td-total">{u.shortName}</td>
                <td>
                  <button onClick={() => setUnitsList(unitsList.filter((x) => x.id !== u.id))} className="btn-delete">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ItemMasters;
