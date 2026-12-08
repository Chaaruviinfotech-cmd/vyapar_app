const pool = require('../Config/db');

addParty = async (req, res) => {

  try {
    const { businessId, name, type, phone, gstin, openingBalance } = req.body;
    if (!businessId || !name || !phone) {
      return res.status(400).json({ success: false, message: 'businessId, name and phone are required' });
    }
    // const partyId = crypto.randomUUID();
    await pool.query(
      `INSERT INTO m_party_or_customer ( business_id, partis_name, type, mobile_number, gstin, opening_balance)
       VALUES ( ?, ?, ?, ?, ?, ?)`,
      [ businessId, name, type || 'CUSTOMER', phone, gstin || null, openingBalance || 0]
    );
    res.status(201).json({ success: true, message: 'Party added successfully' });
  } catch (error) {
    console.error('Add Party Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

getParties = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT *, party_id AS id FROM m_party_or_customer WHERE business_id = ?  AND is_delete = ? ORDER BY create_at DESC`,
      [req.params.businessId, 0 ]
    );
    res.json({ success: true, parties: rows });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

updateParty = async (req, res) => {
  try {
    const { name, type, phone, gstin, openingBalance } = req.body;

    console.log(">????",req.body);
    
    await pool.query(
      `UPDATE m_party_or_customer SET partis_name = ?, type = ?, mobile_number = ?, gstin = ?, opening_balance = ? WHERE party_id = ?`,
      [name, type, phone, gstin || null, openingBalance || 0, req.params.id]
    );
    res.json({ success: true, message: 'Party updated' });
  } catch (error) {
    console.log('Update Party Error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
};

deleteParty = async (req, res) => {
  try {
    await pool.query(`UPDATE m_party_or_customer SET is_delete='1' WHERE party_id = ?`, [req.params.id]);
    res.json({ success: true, message: 'Party deleted' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

module.exports = { addParty, getParties, updateParty, deleteParty };