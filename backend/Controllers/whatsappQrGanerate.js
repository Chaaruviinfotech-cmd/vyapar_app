
const { Client, LocalAuth } = require('whatsapp-web.js');
const QRCode = require('qrcode');

const clients = new Map();
const lastQrs = new Map();

const createQrCode = async (req, res) => {
    try {
        const { businessId } = req.body;

        if (!businessId) {
            return res.status(400).json({
                success: false,
                message: 'Business ID is required'
            });
        }

        const io = req.app.get('io');

        // Already initialized session -> re-emit last QR if available
        if (clients.has(businessId)) {
            if (lastQrs.has(businessId)) {
                io.to(`biz_${businessId}`).emit('whatsapp_qr', {
                    qrCodeUrl: lastQrs.get(businessId)
                });
            }
            return res.json({
                success: true,
                message: 'WhatsApp session already initialized'
            });
        }

        const client = new Client({
            authStrategy: new LocalAuth({
                clientId: businessId,
                dataPath: './whatsapp_sessions'
            }),
            puppeteer: {
                headless: true,
                args: ['--no-sandbox', '--disable-setuid-sandbox']
            }
        });

        global.whatsappClients = global.whatsappClients || new Map();
        global.whatsappClients.set(businessId, client);

        clients.set(businessId, client);

        client.on('qr', async (qr) => {
            try {
                const qrCodeUrl = await QRCode.toDataURL(qr);
                lastQrs.set(businessId, qrCodeUrl);

                io.to(`biz_${businessId}`).emit('whatsapp_qr', {
                    qrCodeUrl
                });
            } catch (error) {
                console.error('QR conversion error:', error);
            }
        });

        client.on('ready', () => {
            lastQrs.delete(businessId);
            io.to(`biz_${businessId}`).emit('whatsapp_status', {
                status: 'CONNECTED',
                phone: client.info?.wid?.user || ''
            });

            console.log(`WhatsApp connected: ${businessId}`);
        });

        client.on('authenticated', () => {
            console.log(`WhatsApp authenticated: ${businessId}`);
        });

        client.on('auth_failure', (message) => {
            io.to(`biz_${businessId}`).emit('whatsapp_status', {
                status: 'ERROR',
                message
            });
        });

        client.on('disconnected', (reason) => {
            clients.delete(businessId);

            io.to(`biz_${businessId}`).emit('whatsapp_status', {
                status: 'IDLE',
                message: reason
            });
        });

        await client.initialize();

        return res.json({
            success: true,
            message: 'WhatsApp initialization started'
        });

    } catch (error) {
        console.error('WhatsApp QR Error:', error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = { createQrCode };
