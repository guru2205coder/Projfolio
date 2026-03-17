import Message from '../models/Message.js';
import User from '../models/User.js';

// Send a message
export const sendMessage = async (req, res) => {
    try {
        const { recipientId, content, type, project } = req.body;
        const senderId = req.user._id;

        const newMessage = new Message({
            sender: senderId,
            recipient: recipientId,
            content: content || 'Shared a project',
            type: type || 'text',
            project
        });

        await newMessage.save();

        // Socket.io logic
        // We need to get the recipient's socket ID from the global map
        const receiverSocketId = req.userSocketMap[recipientId];

        if (receiverSocketId) {
            req.io.to(receiverSocketId).emit('newMessage', newMessage);
        }

        res.status(201).json(newMessage);
    } catch (error) {
        console.error('Error in sendMessage:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get messages between current user and another user
export const getMessages = async (req, res) => {
    try {
        const { id: userToChatId } = req.params;
        const senderId = req.user._id;

        const messages = await Message.find({
            $or: [
                { sender: senderId, recipient: userToChatId },
                { sender: userToChatId, recipient: senderId },
            ],
        })
            .sort({ createdAt: 1 })
            .populate('project', 'title media owner'); // Populate basic project info

        res.status(200).json(messages);
    } catch (error) {
        console.error('Error in getMessages:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Get users for sidebar (users we have chatted with or all users)
// For simplicity, let's just return all users except current one for now, 
// or maybe users followed/following? 
// The user request didn't specify, but "start new chat" usually implies picking from a list.
export const getUsersForSidebar = async (req, res) => {
    try {
        const loggedInUserId = req.user._id;

        // Fetch all users except logged in user
        const allUsers = await User.find({ _id: { $ne: loggedInUserId }, role: { $ne: 'admin' } }).select('-password');

        // Calculate unread message counts
        // We use aggregation for better performance than looping queries
        const unreadCounts = await Message.aggregate([
            {
                $match: {
                    recipient: loggedInUserId,
                    read: false
                }
            },
            {
                $group: {
                    _id: '$sender',
                    count: { $sum: 1 }
                }
            }
        ]);

        // Convert array to map for O(1) lookup
        const unreadMap = {};
        unreadCounts.forEach(item => {
            unreadMap[item._id.toString()] = item.count;
        });

        const usersWithUnreadCounts = allUsers.map(user => ({
            ...user.toObject(),
            unreadCount: unreadMap[user._id.toString()] || 0
        }));

        res.status(200).json(usersWithUnreadCounts);
    } catch (error) {
        console.error('Error in getUsersForSidebar:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

// Mark messages as read
export const markMessagesAsRead = async (req, res) => {
    try {
        const { id: senderId } = req.params;
        const recipientId = req.user._id;

        await Message.updateMany(
            { sender: senderId, recipient: recipientId, read: false },
            { $set: { read: true } }
        );

        res.status(200).json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('Error in markMessagesAsRead:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};
