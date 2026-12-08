const express = require('express');
const router = express.Router();
const { createQrCode } = require('../Controllers/whatsappQrGanerate');
const { sendWhatsAppMessage } = require('../Controllers/sendWhatsAppMessage');

router.post('/send-message', sendWhatsAppMessage);
router.post('/generate-qr', createQrCode);


module.exports = router;