

const sendWhatsAppMessage = async (req, res) => {
    try {
        const { businessId, phone, message } = req.body;

        if (!businessId || !phone || !message?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Business ID, phone and message required'
            });
        }

        const client = global.whatsappClients?.get(businessId);

        if (!client || !client.info) {
            return res.status(409).json({
                success: false,
                message: 'WhatsApp is not connected'
            });
        }

        let number = phone.replace(/\D/g, '');

        // India number: add country code if 10 digits
        if (number.length === 10) {
            number = '91' + number;
        }

        const chatId = `${number}@c.us`;

        const result = await client.sendMessage(
            chatId,
            message.trim()
        );

        return res.json({
            success: true,
            message: 'WhatsApp message sent successfully',
            messageId: result.id._serialized
        });

    } catch (error) {
        console.error('Send WhatsApp Message:', error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { sendWhatsAppMessage };
