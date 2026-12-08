const express = require('express');
const router = express.Router();
const { addParty, getParties, updateParty, deleteParty } = require('../Controllers/partyController');

router.post('/parties', addParty);
router.get('/parties/:businessId', getParties);
router.put('/parties/:id', updateParty);
router.delete('/parties/:id', deleteParty);

module.exports = router;
