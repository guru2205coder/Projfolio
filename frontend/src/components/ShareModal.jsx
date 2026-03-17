import { useState, useEffect, useRef } from 'react';
import { FaTimes, FaSearch, FaPaperPlane, FaSpinner } from 'react-icons/fa';
import api from '../services/api';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ShareModal = ({ isOpen, onClose, project }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const modalRef = useRef();

    useEffect(() => {
        if (isOpen) {
            console.log("ShareModal opened. Fetching users...");
            fetchUsers();
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
            setSearchTerm('');
        }
        return () => { document.body.style.overflow = 'unset'; };
    }, [isOpen]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get("/messages/users");
            console.log("API Response:", res.data);

            if (Array.isArray(res.data) && res.data.length > 0) {
                setUsers(res.data);
            } else {
                console.log("Using Mock User");
                setUsers([{
                    _id: 'mock_user',
                    username: 'DebugUser',
                    firstName: 'Debug',
                    lastName: 'Mode',
                    profilePicture: ''
                }]);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
            setUsers([{
                _id: 'error_mock',
                username: 'ErrorFallback',
                firstName: 'Error',
                lastName: 'Occurred',
                profilePicture: ''
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleShare = async (recipientId) => {
        setSending(true);
        try {
            await api.post("/messages/send", {
                recipientId,
                content: `Check out this project: ${project.title}`,
                type: 'project',
                project: project._id
            });
            toast.success("Project shared successfully!");
            onClose();
        } catch (error) {
            console.error("Share error:", error);
            toast.error("Failed to share project");
        } finally {
            setSending(false);
        }
    };

    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    const filteredUsers = users.filter(user => {
        const u = user.username || '';
        const f = user.firstName || '';
        const l = user.lastName || '';
        const full = `${f} ${l}`.trim();
        return u.toLowerCase().includes(searchTerm.toLowerCase()) ||
            full.toLowerCase().includes(searchTerm.toLowerCase());
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60">
            <div
                ref={modalRef}
                className="w-full max-w-md bg-white dark:bg-gray-800 border border-gray-700 rounded-xl shadow-2xl mx-4 overflow-hidden"
            >
                <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-100 dark:bg-gray-900">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Share Project (DEBUG MODE)</h3>
                    <button onClick={onClose} className="p-2 text-gray-500 hover:text-red-500 transition-colors">
                        <FaTimes />
                    </button>
                </div>

                <div className="p-4 border-b border-gray-700">
                    <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:outline-none focus:border-blue-500"
                        />
                    </div>
                </div>

                <div className="max-h-[50vh] overflow-y-auto p-2 bg-white dark:bg-gray-800 h-[300px]">
                    {loading ? (
                        <div className="flex justify-center items-center h-full">
                            <span className="loading loading-spinner loading-lg"></span>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="p-8 text-center text-gray-500">
                            No users found.
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {filteredUsers.map((user) => (
                                <div
                                    key={user._id}
                                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={getImageUrl(user.profilePicture)}
                                            alt={user.username}
                                            className="w-10 h-10 rounded-full object-cover border border-gray-600"
                                        />
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {user.username}
                                            </div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                                {user.firstName} {user.lastName}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleShare(user._id)}
                                        disabled={sending}
                                        className="p-2 text-blue-500 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-full"
                                    >
                                        {sending ? <FaSpinner className="animate-spin" /> : <FaPaperPlane />}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ShareModal;
