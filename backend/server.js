const express = require('express');
const http = require('http');
const dotenv = require('dotenv');
const cors = require('cors');
const { Server } = require('socket.io');

const app = express();
dotenv.config();

const port = process.env.PORT || 5001;

const Router = require('./Routers/whatsappRoute');
const businessRoute = require('./Routers/businessRoute');
const partyRoute = require('./Routers/partyRoute');
const masterRoutes = require('./Routers/masterRoutes');

app.use(cors({
    origin: 'http://localhost:5173'
}));

app.use(express.json());

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: 'http://localhost:5173',
        methods: ['GET', 'POST']
    }
});

app.set('io', io);

io.on('connection', (socket) => {
    console.log('Frontend connected:', socket.id);

    socket.on('join_business_room', ({ businessId }) => {
        socket.join(`biz_${businessId}`);
        console.log(`Joined room biz_${businessId}`);

        const existingClient = global.whatsappClients?.get(businessId);
        if (existingClient && existingClient.info) {
            socket.emit('whatsapp_status', {
                status: 'CONNECTED',
                phone: existingClient.info?.wid?.user || ''
            });
        }
    });
});

app.use('/api', Router);
app.use('/api', partyRoute);
app.use('/api', businessRoute);
app.use('/api', masterRoutes);

server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});