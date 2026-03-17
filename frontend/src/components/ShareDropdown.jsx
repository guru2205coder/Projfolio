import { useState, useEffect, useRef } from 'react';
import { FaSearch, FaPaperPlane, FaSpinner, FaTimes } from 'react-icons/fa';
import api from '../services/api';
import { toast } from 'react-toastify';

const ShareDropdown = ({ isOpen, onClose, project }) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef();

    useEffect(() => {
        if (isOpen) {
            fetchUsers();
        }
    }, [isOpen]);

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                onClose();
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen, onClose]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const res = await api.get("/messages/users");
            if (Array.isArray(res.data)) {
                setUsers(res.data);
            } else {
                setUsers([]);
            }
        } catch (error) {
            console.error("Error fetching users", error);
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
            console.error("Error sharing project", error);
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
        const username = user.username || '';
        const fullName = ((user.firstName || '') + ' ' + (user.lastName || '')).trim();
        return username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            fullName.toLowerCase().includes(searchTerm.toLowerCase());
    });

    if (!isOpen) return null;

    return (
        <div
            ref={dropdownRef}
            className="absolute top-full left-0 mt-2 w-72 bg-bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
        >
            <div className="p-3 border-b border-border bg-bg-tertiary/50 flex justify-between items-center">
                <h3 className="text-sm font-bold text-text-primary">Share with...</h3>
                <button onClick={onClose} className="text-text-secondary hover:text-primary"><FaTimes /></button>
            </div>

            <div className="p-3 border-b border-border">
                <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted text-xs" />
                    <input
                        type="text"
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-8 pr-3 py-1.5 bg-bg-tertiary border border-border rounded-md text-xs text-text-primary focus:outline-none focus:border-primary"
                        autoFocus
                    />
                </div>
            </div>

            <div className="max-h-[300px] overflow-y-auto p-1">
                {loading ? (
                    <div className="flex justify-center p-4">
                        <div className="spinner w-5 h-5"></div>
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="p-4 text-center">
                        <p className="text-xs text-text-secondary">No users found.</p>
                    </div>
                ) : (
                    <div className="space-y-0.5">
                        {filteredUsers.map((user) => (
                            <button
                                key={user._id}
                                onClick={() => handleShare(user._id)}
                                disabled={sending}
                                className="w-full flex items-center justify-between p-2 rounded-lg hover:bg-bg-hover transition-colors group text-left"
                            >
                                <div className="flex items-center gap-2 overflow-hidden">
                                    <img
                                        src={getImageUrl(user.profilePicture)}
                                        alt={user.username}
                                        className="w-8 h-8 rounded-full object-cover border border-border flex-shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <div className="font-medium text-xs text-text-primary truncate">
                                            {user.username}
                                        </div>
                                    </div>
                                </div>
                                {sending ? (
                                    <FaSpinner className="animate-spin text-primary flex-shrink-0" />
                                ) : (
                                    <FaPaperPlane className="text-text-muted group-hover:text-primary transition-colors flex-shrink-0" size={12} />
                                )}
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ShareDropdown;
