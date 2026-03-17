import { useState, useEffect } from 'react';
import Sidebar from '../components/chat/Sidebar';
import MessageContainer from '../components/chat/MessageContainer';
import api from '../services/api';
import { useSocketContext } from '../context/SocketContext';

const Messages = () => {
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [conversations, setConversations] = useState([]);
    const [loading, setLoading] = useState(false);
    const { socket } = useSocketContext();

    useEffect(() => {
        const getConversations = async () => {
            setLoading(true);
            try {
                const res = await api.get("/messages/users");
                setConversations(res.data);
            } catch (error) {
                console.error("Error fetching users", error);
            } finally {
                setLoading(false);
            }
        };

        getConversations();
    }, []);

    // Listen for incoming messages to update unread counts
    useEffect(() => {
        if (!socket) return;

        socket.on('newMessage', (newMessage) => {
            setConversations((prev) => {
                return prev.map((c) => {
                    if (c._id === newMessage.sender) {
                        // If we are currently chatting with this user, don't increment unread count?
                        // Actually, MessageContainer will mark it read if we are focused.
                        // But for now, let's just increment. If MessageContainer is active, it will call markAsRead immediately after.
                        // Or better: check if selectedConversation is this user.
                        if (selectedConversation?._id === newMessage.sender) {
                            return c; // Active chat, don't show badge
                        }
                        return { ...c, unreadCount: (c.unreadCount || 0) + 1 };
                    }
                    return c;
                });
            });
        });

        return () => socket.off('newMessage');
    }, [socket, selectedConversation]);


    const markAsRead = async (userId) => {
        // Optimistic update
        setConversations(prev => prev.map(c =>
            c._id === userId ? { ...c, unreadCount: 0 } : c
        ));

        try {
            await api.post(`/messages/read/${userId}`);
        } catch (error) {
            console.error('Failed to mark messages as read', error);
        }
    };

    return (
        <div className="flex h-[80vh] rounded-lg overflow-hidden bg-bg-secondary border border-border-primary">
            <Sidebar
                onSelectConversation={setSelectedConversation}
                selectedConversation={selectedConversation}
                conversations={conversations}
                loading={loading}
            />
            <MessageContainer
                selectedConversation={selectedConversation}
                setSelectedConversation={setSelectedConversation}
                onMarkAsRead={markAsRead}
            />
        </div>
    );
};

export default Messages;
