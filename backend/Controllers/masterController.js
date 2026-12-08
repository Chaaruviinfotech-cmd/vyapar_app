const pool = require('../Config/db');

const getStates = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM m_state ORDER BY state_name ASC');        
        if (rows.length > 0) {
            res.json({ states: rows , msg: 'States fetched successfully' });
        } else {
            res.json({ states: [] , msg: 'No states found' });
        }
    } catch (error) {
        // console.error('Error fetching states:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
}
  
module.exports = { getStates };