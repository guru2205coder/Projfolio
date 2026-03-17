import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer } from 'http';
import { Server } from 'socket.io';
import connectDB from './config/db.js';

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Import routes
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import projectRoutes from './routes/projects.js';
import commentRoutes from './routes/comments.js';
import contributionRoutes from './routes/contributions.js';
import notificationRoutes from './routes/notifications.js';
import uploadRoutes from './routes/uploadRoutes.js';
import profilePictureRoutes from './routes/profilePicture.js';
import adminRoutes from './routes/adminRoutes.js';
import messageRoutes from './routes/messages.js';

import User from './models/User.js';

// Initialize Express app
const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "http://localhost:5173", // Frontend URL
        methods: ["GET", "POST"]
    }
});

// Define __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket state
const userSocketMap = {}; // {userId: socketId}

// Make io and userSocketMap accessible to our router
app.use((req, res, next) => {
    req.io = io;
    req.userSocketMap = userSocketMap;
    next();
});

// Serve static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/users', profilePictureRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/contributions', contributionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messageRoutes);

// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to Projfolio API' });
});



// Socket.io connection
io.on('connection', (socket) => {
    console.log('A user connected', socket.id);

    const userId = socket.handshake.query.userId;
    if (userId && userId !== "undefined") {
        userSocketMap[userId] = socket.id;

        // Update user status to online
        User.findByIdAndUpdate(userId, { isOnline: true }).exec();

        // Broadcast online users
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    }

    socket.on('disconnect', () => {
        console.log('User disconnected', socket.id);
        if (userId && userId !== "undefined") {
            delete userSocketMap[userId];

            // Update user status to offline and set lastSeen
            User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: new Date() }).exec();

            io.emit("getOnlineUsers", Object.keys(userSocketMap));
        }
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    });
});

// Start server
const PORT = process.env.PORT || 5000;

httpServer.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
