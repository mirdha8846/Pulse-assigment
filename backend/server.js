const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

// Models
const User = require('./models/User');
const Video = require('./models/Video');

// Route files
const authRoutes = require('./routes/authRoutes');
const videoRoutes = require('./routes/videoRoutes');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST'],
    },
});

// Middleware
app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }));

// Make Socket.io available in request
app.set('socketio', io);

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);

// Static assets
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io Connection Logic
io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Join organization-specific room for real-time updates
    socket.on('joinOrganization', (orgId) => {
        socket.join(orgId);
        console.log(`[Socket] User joined organization room: ${orgId}`);
    });

    socket.on('disconnect', () => {
        console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`[Server] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
