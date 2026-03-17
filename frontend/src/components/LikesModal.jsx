import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaTimes } from 'react-icons/fa';

const LikesModal = ({ isOpen, onClose, users = [] }) => {
    const modalRef = useRef();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (modalRef.current && !modalRef.current.contains(event.target)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = 'hidden';
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.body.style.overflow = 'unset';
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    // Helper function to get full image URL (duplicated for component self-containment or could be util)
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                ref={modalRef}
                className="w-full max-w-md bg-bg-card border border-border rounded-xl shadow-2xl mx-4 overflow-hidden animate-in zoom-in-95 duration-200"
            >
                <div className="flex items-center justify-between p-4 border-b border-border">
                    <h3 className="text-lg font-bold text-text-primary">Likes ({users.length})</h3>
                    <button
                        onClick={onClose}
                        className="p-2 text-text-secondary hover:text-text-primary hover:bg-bg-hover rounded-full transition-colors"
                    >
                        <FaTimes />
                    </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {users.length === 0 ? (
                        <div className="p-8 text-center text-text-secondary">
                            No likes yet.
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {users.map((user) => (
                                <Link
                                    key={user._id}
                                    to={`/profile/${user._id}`}
                                    onClick={onClose}
                                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-bg-tertiary transition-colors group"
                                >
                                    <img
                                        src={getImageUrl(user.profilePicture)}
                                        alt={user.username}
                                        className="w-10 h-10 rounded-full object-cover border border-border"
                                    />
                                    <div>
                                        <div className="font-medium text-text-primary group-hover:text-primary transition-colors">
                                            {user.username}
                                        </div>
                                        {user.firstName && (
                                            <div className="text-xs text-text-muted">
                                                {user.firstName} {user.lastName}
                                            </div>
                                        )}
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LikesModal;
