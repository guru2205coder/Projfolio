import { useState, useEffect } from 'react';
import { socialService } from '../services/socialService';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Notifications = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const data = await socialService.getNotifications();
            setNotifications(data);
        } catch (error) {
            toast.error('Failed to load notifications');
        } finally {
            setLoading(false);
        }
    };

    const handleMarkAsRead = async (id) => {
        try {
            await socialService.markAsRead(id);
            setNotifications(prev => prev.map(n => n._id === id ? { ...n, isRead: true } : n));
        } catch (error) {
            toast.error('Failed to mark as read');
        }
    };

    if (loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    return (
        <div className="container" style={{ padding: 'var(--spacing-2xl) var(--spacing-lg)', minHeight: '100vh' }}>
            <h1 style={{ marginBottom: 'var(--spacing-2xl)' }}>Notifications</h1>
            {notifications.length === 0 ? (
                <div className="empty-state"><p>No notifications</p></div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
                    {notifications.map((notification) => (
                        <div
                            key={notification._id}
                            onClick={() => !notification.isRead && handleMarkAsRead(notification._id)}
                            style={{
                                padding: 'var(--spacing-lg)',
                                background: notification.isRead ? 'var(--bg-card)' : 'var(--bg-tertiary)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius-lg)',
                                cursor: 'pointer',
                                transition: 'all var(--transition-fast)',
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'start', gap: 'var(--spacing-md)' }}>
                                <img src={notification.sender?.profilePicture} alt="" style={{ width: '40px', height: '40px', borderRadius: 'var(--radius-full)' }} />
                                <div style={{ flex: 1 }}>
                                    <p style={{ marginBottom: 'var(--spacing-xs)' }}>{notification.message}</p>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Notifications;
