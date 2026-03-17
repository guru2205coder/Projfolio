import { useState, useEffect, useRef } from 'react';
import { FaBell } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { getNotifications, getUnreadCount, markAsRead, markAllAsRead } from '../services/notificationService';
import { useAuth } from '../context/AuthContext';
import { useSocketContext } from '../context/SocketContext';
import { formatDistanceToNow } from 'date-fns';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);
    const { user } = useAuth();
    const { socket } = useSocketContext();

    useEffect(() => {
        if (user) {
            fetchUnreadCount();
        }
    }, [user]);

    useEffect(() => {
        if (isOpen && user) {
            fetchNotifications();
        }
    }, [isOpen, user]);

    // Request notification permission on mount
    useEffect(() => {
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        if (!socket) return;

        socket.on('newNotification', (newNotification) => {
            // Update unread count
            setUnreadCount((prev) => prev + 1);

            // Update notifications list if loaded
            setNotifications((prev) => [newNotification, ...prev]);

            // Optional: Show browser notification if not on the page or dropdown closed
            if (Notification.permission === 'granted' && document.hidden) {
                new Notification('New Notification', {
                    body: newNotification.message,
                    icon: '/logo.png' // or app logo
                });
            }
        });

        return () => {
            socket.off('newNotification');
        };
    }, [socket]);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                if (isOpen) {
                    handleClose();
                }
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]); // Add isOpen dependency to capture current state

    const handleClose = async () => {
        setIsOpen(false);
        // Mark all as read when closing, so they disappear next time
        if (notifications.length > 0) {
            try {
                await markAllAsRead();
                setUnreadCount(0);
                // We don't clear notifications state immediately to avoid UI flickering while closing
                // But next fetch will return empty array because we filter by unread in backend
            } catch (error) {
                console.error('Error marking all as read:', error);
            }
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const { count } = await getUnreadCount();
            setUnreadCount(count);
        } catch (error) {
            console.error('Error fetching unread count:', error);
        }
    };

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const data = await getNotifications();
            setNotifications(data);
        } catch (error) {
            console.error('Error fetching notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleNotificationClick = async (notification) => {
        if (!notification.isRead) {
            try {
                await markAsRead(notification._id);
                setUnreadCount((prev) => Math.max(0, prev - 1));
                setNotifications((prev) =>
                    prev.map((n) =>
                        n._id === notification._id ? { ...n, isRead: true } : n
                    )
                );
            } catch (error) {
                console.error('Error marking notification as read:', error);
            }
        }
        setIsOpen(false);
    };

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/40';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    const getNotificationLink = (notification) => {
        switch (notification.type) {
            case 'project':
            case 'like':
            case 'comment':
                // Check if project is populated (object) or just ID (string)
                const projectId = notification.project?._id || notification.project;
                return projectId ? `/project/${projectId}` : '#';
            case 'follow':
                return `/profile/${notification.sender?._id}`;
            default:
                return '#';
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => isOpen ? handleClose() : setIsOpen(true)}
                className="relative p-2 rounded-full text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-300 shadow-sm hover:shadow-md"
            >
                <FaBell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-red-600 rounded-full">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-bg-card border border-border rounded-md shadow-lg overflow-hidden z-50">
                    <div className="px-4 py-2 border-b border-border bg-bg-secondary">
                        <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {loading ? (
                            <div className="p-4 text-center text-text-secondary">Loading...</div>
                        ) : notifications.length === 0 ? (
                            <div className="p-4 text-center text-text-secondary">No notifications</div>
                        ) : (
                            notifications.map((notification) => (
                                <Link
                                    key={notification._id}
                                    to={getNotificationLink(notification)}
                                    onClick={() => handleNotificationClick(notification)}
                                    className={`block px-4 py-3 hover:bg-bg-secondary transition-colors border-b border-border last:border-b-0 ${!notification.isRead ? 'bg-primary/5' : ''
                                        }`}
                                >
                                    <div className="flex items-start space-x-3">
                                        <img
                                            src={getImageUrl(notification.sender?.profilePicture)}
                                            alt="Profile"
                                            className="w-8 h-8 rounded-full object-cover border border-border flex-shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-text-primary">
                                                <span className="font-semibold">{notification.sender?.username || 'Unknown User'}</span>{' '}
                                                {notification.message}
                                            </p>
                                            <p className="text-xs text-text-secondary mt-1">
                                                {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                                            </p>
                                        </div>
                                        {!notification.isRead && (
                                            <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5"></span>
                                        )}
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
