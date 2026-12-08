const pool = require('../Config/db');

// 1. Register Company / Business
exports.registerBusiness = async (req, res) => {
  try {
    const { businessName, ownerName, phone, email, gstin, state, address, password } = req.body;
    if (!businessName || !ownerName || !phone || !password) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    // const id = crypto.randomUUID();
    const passwordHash = password;

    await pool.query(
      `INSERT INTO businesses ( business_name, owner_name, phone, email, gstin, state, address, password_hash)
       VALUES ( ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ businessName, ownerName, phone, email || null, gstin || null, state || 'Maharashtra (27)', address || null, passwordHash]
    );

    res.status(201).json({
      success: true,
      message: 'Business registered successfully',

    });
  } catch (error) {
    console.error('Register Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 1.5 Login Business
exports.loginBusiness = async (req, res) => {
  try {
    const { phone, password } = req.body;
    if (!phone || !password) {
      return res.status(400).json({ success: false, message: 'Phone and password are required' });
    }

    const passwordHash = password;
    const [rows] = await pool.query(
      `SELECT id, business_name, owner_name, phone, gstin, state, whatsapp_connected 
       FROM businesses WHERE phone = ? AND password_hash = ?`,
      [phone, passwordHash]
    );

    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid phone number or password' });
    }

    res.json({
      success: true,
      message: 'Login successful',
      business: rows[0],
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 2. Add Client / Supplier (Party)
exports.addParty = async (req, res) => {
  try {
    const { businessId, name, type, phone, gstin, openingBalance } = req.body;
    if (!businessId || !name || !phone) {
      return res.status(400).json({ success: false, message: 'businessId, name and phone are required' });
    }

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await pool.query(
      `INSERT INTO m_party_or_customer (id, business_id, name, type, phone, gstin, opening_balance)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, businessId, name, type || 'CUSTOMER', phone, gstin || null, openingBalance || 0]
    );

    res.status(201).json({ success: true, message: 'Party added successfully', partyId: id });
  } catch (error) {
    console.error('Add Party Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 3. Get All Parties for a Business
exports.getParties = async (req, res) => {
  try {
    const { businessId } = req.params;
    const [rows] = await pool.query(
      `SELECT * FROM m_party_or_customer WHERE business_id = ? ORDER BY created_at DESC`,
      [businessId]
    );
    res.json({ success: true, parties: rows });
  } catch (error) {
    console.error('Get Parties Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 4. Save Purchase Entry
exports.addPurchase = async (req, res) => {
  try {
    const { businessId, supplierName, billNo, itemName, qty, rate, gstPercent, grandTotal } = req.body;
    if (!businessId || !supplierName || !itemName) {
      return res.status(400).json({ success: false, message: 'Required purchase fields missing' });
    }

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await pool.query(
      `INSERT INTO purchases (id, business_id, supplier_name, bill_no, item_name, qty, rate, gst_percent, total_amount)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, businessId, supplierName, billNo || 'PUR-001', itemName, qty || 1, rate || 0, gstPercent || 18, grandTotal || 0]
    );

    // Automatically add purchased qty to existing item's stock
    await pool.query(
      `UPDATE items SET current_stock = current_stock + ? WHERE business_id = ? AND LOWER(name) = LOWER(?)`,
      [qty || 1, businessId, itemName.trim()]
    );

    res.status(201).json({ success: true, message: 'Purchase saved successfully', purchaseId: id });
  } catch (error) {
    console.error('Purchase Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 5. Generate & Save Sale Bill (Invoice)
exports.createInvoice = async (req, res) => {
  try {
    const { businessId, invoiceNo, customerName, customerPhone, subtotal, totalTax, grandTotal, items = [] } = req.body;
    if (!businessId || !customerName || !customerPhone) {
      return res.status(400).json({ success: false, message: 'Required invoice fields missing' });
    }

    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await pool.query(
      `INSERT INTO invoices (id, business_id, invoice_no, customer_name, customer_phone, subtotal, tax_amount, grand_total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, businessId, invoiceNo || 'INV-1001', customerName, customerPhone, subtotal || 0, totalTax || 0, grandTotal || 0]
    );

    // Record stock_ledger & decrement item stock for each sold item
    for (const line of items) {
      if (!line.name) continue;
      await pool.query(
        `UPDATE items SET current_stock = current_stock - ? WHERE business_id = ? AND LOWER(name) = LOWER(?)`,
        [line.qty || 1, businessId, line.name.trim()]
      );
      await pool.query(
        `INSERT INTO stock_ledger (id, business_id, item_name, party_name, invoice_no, change_qty, rate, transaction_type, reference_id)
         VALUES (UUID(), ?, ?, ?, ?, ?, ?, 'SALE', ?)`,
        [businessId, line.name.trim(), customerName, invoiceNo || 'INV-1001', -(line.qty || 1), line.price || 0, id]
      );
    }

    res.status(201).json({ success: true, message: 'Invoice saved successfully', invoiceId: id });
  } catch (error) {
    console.error('Invoice Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 6. Get All Purchases for a Business
exports.getPurchases = async (req, res) => {
  try {
    const { businessId } = req.params;
    const [rows] = await pool.query(
      `SELECT * FROM purchases WHERE business_id = ? ORDER BY created_at DESC`,
      [businessId]
    );
    res.json({ success: true, purchases: rows });
  } catch (error) {
    console.error('Get Purchases Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 7. Get All Invoices for a Business
exports.getInvoices = async (req, res) => {
  try {
    const { businessId } = req.params;
    const [rows] = await pool.query(
      `SELECT * FROM invoices WHERE business_id = ? ORDER BY created_at DESC`,
      [businessId]
    );
    res.json({ success: true, invoices: rows });
  } catch (error) {
    console.error('Get Invoices Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 8. Sync Offline Pending Data to MySQL
exports.syncPush = async (req, res) => {
  const { invoices = [], purchases = [], parties = [] } = req.body;
  try {
    for (const inv of invoices) {
      await pool.query(
        `INSERT INTO invoices (id, business_id, invoice_no, customer_name, customer_phone, subtotal, tax_amount, grand_total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE grand_total = VALUES(grand_total)`,
        [inv.id, inv.businessId, inv.invoiceNo, inv.customerName, inv.customerPhone, inv.subtotal || 0, inv.totalTax || 0, inv.grandTotal || 0]
      );
    }
    for (const pur of purchases) {
      await pool.query(
        `INSERT INTO purchases (id, business_id, supplier_name, bill_no, item_name, qty, rate, gst_percent, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE total_amount = VALUES(total_amount)`,
        [pur.id, pur.businessId, pur.supplierName, pur.billNo, pur.itemName, pur.qty || 1, pur.rate || 0, pur.gstPercent || 18, pur.grandTotal || 0]
      );
    }
    for (const par of parties) {
      await pool.query(
        `INSERT INTO m_party_or_customer (id, business_id, name, type, phone, gstin, opening_balance)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        [par.id, par.businessId, par.name, par.type || 'CUSTOMER', par.phone, par.gstin || null, par.openingBalance || 0]
      );
    }
    res.json({ success: true, syncedCount: invoices.length + purchases.length + parties.length });
  } catch (error) {
    console.error('Sync Push Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

// 9. Update & Delete Party
exports.updateParty = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, phone, gstin, openingBalance } = req.body;
    await pool.query(
      `UPDATE parties SET name = ?, type = ?, phone = ?, gstin = ?, opening_balance = ? WHERE id = ?`,
      [name, type, phone, gstin || null, openingBalance || 0, id]
    );
    res.json({ success: true, message: 'Party updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteParty = async (req, res) => {
  try {
    await pool.query(`DELETE FROM parties WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Party deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 10. Update & Delete Purchase
exports.updatePurchase = async (req, res) => {
  try {
    const { id } = req.params;
    const { supplierName, billNo, itemName, qty, rate, gstPercent, grandTotal } = req.body;
    await pool.query(
      `UPDATE purchases SET supplier_name = ?, bill_no = ?, item_name = ?, qty = ?, rate = ?, gst_percent = ?, total_amount = ? WHERE id = ?`,
      [supplierName, billNo, itemName, qty, rate, gstPercent, grandTotal, id]
    );
    res.json({ success: true, message: 'Purchase updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deletePurchase = async (req, res) => {
  try {
    await pool.query(`DELETE FROM purchases WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Purchase deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 11. Update & Delete Invoice
exports.updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const { invoiceNo, customerName, customerPhone, subtotal, totalTax, grandTotal } = req.body;
    await pool.query(
      `UPDATE invoices SET invoice_no = ?, customer_name = ?, customer_phone = ?, subtotal = ?, tax_amount = ?, grand_total = ? WHERE id = ?`,
      [invoiceNo, customerName, customerPhone, subtotal, totalTax, grandTotal, id]
    );
    res.json({ success: true, message: 'Invoice updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteInvoice = async (req, res) => {
  try {
    await pool.query(`DELETE FROM invoices WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Invoice deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 12. Items CRUD
exports.addItem = async (req, res) => {
  try {
    const { businessId, itemType, name, hsnCode, unit, category, sku, salePrice, purchasePrice, taxRate, openingStock, minStockAlert } = req.body;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await pool.query(
      `INSERT INTO items (id, business_id, item_type, name, hsn_code, unit, category, sku, sale_price, purchase_price, tax_rate, current_stock, min_stock_alert)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, businessId, itemType || 'PRODUCT', name, hsnCode || null, unit || 'PCS', category || 'General', sku || null, salePrice || 0, purchasePrice || 0, taxRate || 0, openingStock || 0, minStockAlert || 5]
    );
    res.status(201).json({ success: true, message: 'Item added', itemId: id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getItems = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM items WHERE business_id = ? ORDER BY created_at DESC`, [req.params.businessId]);
    res.json({ success: true, items: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { itemType, name, hsnCode, unit, category, sku, salePrice, purchasePrice, taxRate, openingStock, minStockAlert } = req.body;
    await pool.query(
      `UPDATE items SET item_type=?, name=?, hsn_code=?, unit=?, category=?, sku=?, sale_price=?, purchase_price=?, tax_rate=?, current_stock=?, min_stock_alert=? WHERE id=?`,
      [itemType || 'PRODUCT', name, hsnCode || null, unit || 'PCS', category || 'General', sku || null, salePrice || 0, purchasePrice || 0, taxRate || 0, openingStock || 0, minStockAlert || 5, req.params.id]
    );
    res.json({ success: true, message: 'Item updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteItem = async (req, res) => {
  try {
    await pool.query(`DELETE FROM items WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Item deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 13. Bank & Cash Accounts
exports.addBankAccount = async (req, res) => {
  try {
    const { businessId, accountName, accountType, openingBalance, accountNumber, ifscCode } = req.body;
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    await pool.query(
      `INSERT INTO bank_accounts (id, business_id, account_name, account_type, opening_balance, account_number, ifsc_code)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id, businessId, accountName, accountType || 'BANK', openingBalance || 0, accountNumber || null, ifscCode || null]
    );
    res.status(201).json({ success: true, message: 'Account saved', accountId: id });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.getBankAccounts = async (req, res) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM bank_accounts WHERE business_id = ? ORDER BY created_at DESC`, [req.params.businessId]);
    res.json({ success: true, accounts: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

exports.deleteBankAccount = async (req, res) => {
  try {
    await pool.query(`DELETE FROM bank_accounts WHERE id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 14. Reports Summary
exports.getReports = async (req, res) => {
  try {
    const { businessId } = req.params;
    const [[sales]] = await pool.query(`SELECT COALESCE(SUM(grand_total), 0) AS totalSales FROM invoices WHERE business_id = ?`, [businessId]);
    const [[purchases]] = await pool.query(`SELECT COALESCE(SUM(total_amount), 0) AS totalPurchases FROM purchases WHERE business_id = ?`, [businessId]);
    const [[parties]] = await pool.query(`SELECT COUNT(*) AS totalParties FROM m_party_or_customer WHERE business_id = ?`, [businessId]);
    const [recentInvoices] = await pool.query(`SELECT id, invoice_no, customer_name, customer_phone, grand_total FROM invoices WHERE business_id = ? ORDER BY created_at DESC LIMIT 20`, [businessId]);

    res.json({
      success: true,
      report: {
        totalSales: sales.totalSales,
        totalPurchases: purchases.totalPurchases,
        totalParties: parties.totalParties,
        recentInvoices,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// 15. Get Item Transactions (Purchases & Stock History)
exports.getItemTransactions = async (req, res) => {
  try {
    const { businessId, itemName } = req.params;
    const [purchases] = await pool.query(
      `SELECT id, created_at AS date, 'Purchase' AS type, bill_no AS ref_no, supplier_name AS party_name, qty, rate AS price, 'IN' AS status
       FROM purchases WHERE business_id = ? AND LOWER(item_name) = LOWER(?)`,
      [businessId, itemName]
    );
    let sales = [];
    try {
      const [saleRows] = await pool.query(
        `SELECT id, created_at AS date, 'Sale' AS type, invoice_no AS ref_no, party_name, ABS(change_qty) AS qty, rate AS price, 'OUT' AS status
         FROM stock_ledger WHERE business_id = ? AND LOWER(item_name) = LOWER(?)`,
        [businessId, itemName]
      );
      sales = saleRows;
    } catch {
      // stock_ledger table may not exist yet
    }
    const all = [...purchases, ...sales].sort((a, b) => new Date(b.date) - new Date(a.date));
    res.json({ success: true, transactions: all });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
