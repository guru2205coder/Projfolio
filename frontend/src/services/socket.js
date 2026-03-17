import { io } from 'socket.io-client';

// Create socket connection
// Use the backend URL
const socket = io('http://localhost:5000', {
    autoConnect: true,
    reconnection: true,
});

export default socket;
