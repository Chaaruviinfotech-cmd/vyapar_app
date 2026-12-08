import React, { useState, useEffect } from 'react';
import '../assets/css/forms.css';
import '../assets/mediaQuery/formsMedia.css';
import { useDispatch } from 'react-redux';
import { fetchItemsAction, saveItemAction, deleteItemAction, fetchItemTransactionsAction } from '../Services/Actions/itemActions';
import ItemMasters from './ItemMasters';

function ItemForm({ businessId }) {
  const dispatch = useDispatch();
  const [showAddForm, setShowAddForm] = useState(false);
  const [itemType, setItemType] = useState('PRODUCT');
  const [activeSubTab, setActiveSubTab] = useState('pricing');
  const [item, setItem] = useState({
    name: '',
    hsnCode: '',
    unit: 'PCS',
    category: 'General',
    itemCode: '',
    salePrice: '',
    purchasePrice: '',
    taxRate: 18,
    openingStock: '0',
    minStockAlert: '5',
  });

  const [itemsList, setItemsList] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchItems = async () => {
    if (!businessId) return;
    const data = await dispatch(fetchItemsAction(businessId));
    if (data?.success) {
      setItemsList(data.items);
      if (data.items.length > 0 && !selectedItem) {
        setSelectedItem(data.items[0]);
      }
    }
  };

  useEffect(() => {
    fetchItems();
  }, [businessId]);

  const handleEdit = (it) => {
    setEditingId(it.id);
    setItemType(it.item_type || 'PRODUCT');
    setItem({
      name: it.name,
      hsnCode: it.hsn_code || '',
      unit: it.unit || 'PCS',
      category: it.category || 'General',
      itemCode: it.sku || '',
      salePrice: String(it.sale_price || ''),
      purchasePrice: String(it.purchase_price || ''),
      taxRate: Number(it.tax_rate ?? 18),
      openingStock: String(it.current_stock || 0),
      minStockAlert: String(it.min_stock_alert || 5),
    });
    setShowAddForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    await dispatch(deleteItemAction(id));
    if (selectedItem?.id === id) setSelectedItem(null);
    fetchItems();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (item.name.trim().length < 2) return setError('Item Name must be at least 2 characters.');

    if (!editingId && itemsList.some((it) => it.name.trim().toLowerCase() === item.name.trim().toLowerCase())) {
      return setError('This item already exists! Please select it from the list and click Edit.');
    }

    setLoading(true);
    const data = await dispatch(
      saveItemAction(
        {
          businessId,
          itemType,
          name: item.name.trim(),
          hsnCode: item.hsnCode.trim(),
          unit: item.unit,
          category: item.category,
          sku: item.itemCode.trim(),
          salePrice: Number(item.salePrice) || 0,
          purchasePrice: Number(item.purchasePrice) || 0,
          taxRate: Number(item.taxRate) || 0,
          openingStock: Number(item.openingStock) || 0,
          minStockAlert: Number(item.minStockAlert) || 5,
        },
        editingId
      )
    );
    setLoading(false);

    if (!data?.success) {
      setError(data?.message || 'Failed to save item.');
    } else {
      setSuccessMsg(editingId ? 'Item updated! ✓' : 'Item added! ✓');
      setEditingId(null);
      setShowAddForm(false);
      setItem({ name: '', hsnCode: '', unit: 'PCS', category: 'General', itemCode: '', salePrice: '', purchasePrice: '', taxRate: 18, openingStock: '0', minStockAlert: '5' });
      fetchItems();
    }
  };

  const uniqueItems = itemsList.filter(
    (it, index, self) =>
      index === self.findIndex((t) => t.name.trim().toLowerCase() === it.name.trim().toLowerCase())
  );

  const filteredItems = uniqueItems.filter((it) =>
    it.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [itemTransactions, setItemTransactions] = useState([]);

  useEffect(() => {
    if (!selectedItem || !businessId) {
      setItemTransactions([]);
      return;
    }
    dispatch(fetchItemTransactionsAction(businessId, selectedItem.name)).then((data) => {
      const list = data?.success ? data.transactions : [];
      const formatted = list.map((t) => ({
        id: t.id,
        date: new Date(t.date).toLocaleDateString(),
        type: t.type,
        qty: `+${t.qty} ${selectedItem.unit || 'PCS'}`,
        price: `₹${Number(t.price || 0).toFixed(2)}`,
        status: t.status,
      }));
      setItemTransactions([
        ...formatted,
        {
          id: 'open-1',
          date: selectedItem.created_at ? new Date(selectedItem.created_at).toLocaleDateString() : 'Today',
          type: 'Opening Stock (Added)',
          qty: `+${selectedItem.current_stock || 0} ${selectedItem.unit || 'PCS'}`,
          price: `₹${Number(selectedItem.purchase_price || 0).toFixed(2)}`,
          status: 'IN',
        },
      ]);
    });
  }, [selectedItem, businessId]);

  const [topTab, setTopTab] = useState('PRODUCTS'); // PRODUCTS | SERVICES | CATEGORY | UNITS
  const [txSearch, setTxSearch] = useState('');

  return (
    <div className="form-stack">
      {/* Top Tabs Bar: PRODUCTS | SERVICES | CATEGORY | UNITS */}
      <div className="form-card" style={{ padding: '10px 16px', display: 'flex', gap: '24px', borderBottom: '2px solid var(--border-color)' }}>
        {['PRODUCTS', 'SERVICES', 'CATEGORY', 'UNITS'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setTopTab(tab)}
            style={{
              background: 'none',
              border: 'none',
              borderBottom: topTab === tab ? '2.5px solid var(--primary)' : '2.5px solid transparent',
              padding: '6px 4px',
              fontSize: '12.5px',
              fontWeight: '700',
              color: topTab === tab ? 'var(--primary-dark)' : 'var(--text-muted)',
              cursor: 'pointer',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* SERVICES, CATEGORY, UNITS Master Tabs */}
      {topTab !== 'PRODUCTS' && <ItemMasters tabType={topTab} />}

      {/* Add / Edit Item Form (Shown on PRODUCTS tab when adding/editing) */}
      {topTab === 'PRODUCTS' && showAddForm && (
        <div className="form-card">
          <div className="form-header-row">
            <h4 className="form-card-title">{editingId ? '✏️ Edit Item' : '🛍️ Add New Item'}</h4>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="button" onClick={() => setItemType('PRODUCT')} className={itemType === 'PRODUCT' ? 'btn-primary-grad' : 'btn-edit'}>Product</button>
              <button type="button" onClick={() => setItemType('SERVICE')} className={itemType === 'SERVICE' ? 'btn-primary-grad' : 'btn-edit'}>Service</button>
              <button type="button" onClick={() => setShowAddForm(false)} className="btn-delete">✕ Close</button>
            </div>
          </div>

          {error && <div className="alert-error">⚠️ {error}</div>}
          {successMsg && <div className="alert-success">{successMsg}</div>}

          <form onSubmit={handleSubmit} className="form-stack">
            <div className="form-grid-auto">
              <div>
                <label className="form-label">Item Name *</label>
                <input type="text" className="form-input" placeholder="e.g. AALU" value={item.name} onChange={(e) => setItem({ ...item, name: e.target.value })} required />
              </div>
              <div>
                <label className="form-label">Item HSN</label>
                <input type="text" className="form-input" placeholder="HSN Code" value={item.hsnCode} onChange={(e) => setItem({ ...item, hsnCode: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Unit</label>
                <select className="form-input" value={item.unit} onChange={(e) => setItem({ ...item, unit: e.target.value })}>
                  <option value="PCS">PCS</option>
                  <option value="BOX">BOX</option>
                  <option value="KG">KG</option>
                  <option value="MTR">MTR</option>
                  <option value="LTR">LTR</option>
                </select>
              </div>
              <div>
                <label className="form-label">Sale Price (₹)</label>
                <input type="number" className="form-input" placeholder="0.00" value={item.salePrice} onChange={(e) => setItem({ ...item, salePrice: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Purchase Price (₹)</label>
                <input type="number" className="form-input" placeholder="0.00" value={item.purchasePrice} onChange={(e) => setItem({ ...item, purchasePrice: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Opening Stock</label>
                <input type="number" className="form-input" value={item.openingStock} onChange={(e) => setItem({ ...item, openingStock: e.target.value })} />
              </div>
            </div>

            <div className="form-footer-row">
              <span className="form-summary-text">GST: {item.taxRate}% | Unit: {item.unit}</span>
              <button type="submit" disabled={loading} className="btn-primary-grad">
                {loading ? 'Saving...' : editingId ? 'Update Item' : '+ Save Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Vyapar 2-Column Split View (Shown ONLY when not adding/editing) */}
      {topTab === 'PRODUCTS' && !showAddForm && (
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(220px, 270px) 1fr', gap: '16px', alignItems: 'start' }}>
        {/* LEFT SIDEBAR: Item List */}
        <div className="form-card" style={{ padding: '14px' , height : '100%', overflowY: 'auto'}}>
          <div className="form-header-row" style={{ marginBottom: '10px' }}>
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '58%' }}
            />
            <button type="button" onClick={() => { setEditingId(null); setShowAddForm(true); }} className="btn-primary-grad" style={{ padding: '7px 10px', fontSize: '11.5px' }}>
              + Add Item
            </button>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', padding: '6px 8px', borderBottom: '1px solid var(--border-color)' }}>
            <span>ITEM</span>
            <span>QUANTITY</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', maxHeight: '380px', overflowY: 'auto', marginTop: '6px' }}>
            {filteredItems.length === 0 ? (
              <p className="form-summary-text" style={{ textAlign: 'center', padding: '12px 0' }}>No items found.</p>
            ) : (
              filteredItems.map((it) => {
                const isSelected = selectedItem?.id === it.id;
                return (
                  <div
                    key={it.id}
                    onClick={() => setSelectedItem(it)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '8px 10px',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#E0F2FE' : 'transparent',
                    }}
                  >
                    <span style={{ fontSize: '12.5px', fontWeight: isSelected ? '700' : '500', color: isSelected ? '#0369A1' : '#0F172A' }}>
                      {it.name}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: '600', color: Number(it.current_stock) > 0 ? '#059669' : '#DC2626' }}>
                      {it.current_stock}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT MAIN PANEL: Selected Item Stock Summary & Transactions */}
        <div className="form-stack">
          {selectedItem ? (
            <>
              <div className="form-card">
                <div className="form-header-row">
                  <div>
                    <h4 className="form-card-title" style={{ fontSize: '16px', marginBottom: '6px', textTransform: 'uppercase' }}>
                      {selectedItem.name}
                    </h4>
                    <div className="form-summary-text" style={{ marginBottom: '3px' }}>
                      SALE PRICE: <b style={{ color: '#059669' }}>₹{Number(selectedItem.sale_price || 0).toFixed(2)}</b> (excl)
                    </div>
                    <div className="form-summary-text">
                      PURCHASE PRICE: <b style={{ color: '#059669' }}>₹{Number(selectedItem.purchase_price || 0).toFixed(2)}</b> (excl)
                    </div>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <button onClick={() => handleEdit(selectedItem)} className="btn-primary-grad" style={{ padding: '6px 12px', fontSize: '11.5px', marginBottom: '8px' }}>
                      ⚙️ ADJUST ITEM
                    </button>
                    <div style={{ fontSize: '11.5px', color: '#DC2626', fontWeight: '600' }}>
                      STOCK QUANTITY: <b>{selectedItem.current_stock}</b>
                    </div>
                    <div style={{ fontSize: '11.5px', color: '#059669', fontWeight: '600' }}>
                      STOCK VALUE: <b>₹{(Number(selectedItem.current_stock || 0) * Number(selectedItem.purchase_price || 0)).toFixed(2)}</b>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                  <button onClick={() => handleEdit(selectedItem)} className="btn-edit">✏️ Edit</button>
                  <button onClick={() => handleDelete(selectedItem.id)} className="btn-delete">🗑️ Delete</button>
                </div>
              </div>

              <div className="form-card table-wrap" style={{ height: '70vh', }}>
                <div className="form-header-row">
                  <h4 className="form-card-title">TRANSACTIONS</h4>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="🔍 Search transactions..."
                    value={txSearch}
                    onChange={(e) => setTxSearch(e.target.value)}
                    style={{ width: '200px' }}
                  />
                </div>
                <table className="vyapar-table">
                  <thead>
                    <tr>
                      <th>TYPE</th>
                      <th>INVOICE/REF...</th>
                      <th>NAME</th>
                      <th>DATE</th>
                      <th>QUANTITY</th>
                      <th>PRICE / UNIT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itemTransactions
                      .filter((tx) => tx.type.toLowerCase().includes(txSearch.toLowerCase()))
                      .map((tx) => (
                        <tr key={tx.id}>
                          <td className="td-bold">{tx.type}</td>
                          <td>-</td>
                          <td>{selectedItem.name}</td>
                          <td>{tx.date}</td>
                          <td className={tx.status === 'IN' ? 'td-customer' : 'td-supplier'}>{tx.qty}</td>
                          <td>{tx.price}</td>
                          <td>{tx.status === 'IN' ? 'Paid' : 'Sale'}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="form-card" style={{ textAlign: 'center', padding: '40px' }}>
              <p className="form-summary-text">Select an item from the left sidebar to view its stock &amp; transactions, or click <b>+ Add Item</b>.</p>
            </div>
          )}
        </div>
      </div>
      )}
    </div>
  );
}

export default ItemForm;
