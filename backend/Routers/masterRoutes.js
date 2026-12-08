const express = require('express');
const router = express.Router();
const { getStates } = require('../Controllers/masterController');

router.get('/getstates', getStates);

module.exports = router;