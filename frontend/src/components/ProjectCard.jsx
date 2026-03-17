import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaHeart, FaEye, FaUserPlus, FaUserCheck } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import socket from '../services/socket';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';

const ProjectCard = ({ project, onLike }) => {
    const {
        _id,
        title,
        description,
        owner,
        techStack,
        likes,
        views: initialViews,
        media,
    } = project;

    const { user: currentUser } = useAuth();
    const [isFollowing, setIsFollowing] = useState(false);
    const [isLiked, setIsLiked] = useState(false);
    const [views, setViews] = useState(initialViews);

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    useEffect(() => {
        if (currentUser && owner) {
            setIsFollowing(currentUser.following?.includes(owner._id));
        }
        if (currentUser && likes) {
            // Check if likes contains user ID (if populated, check _id)
            const hasLiked = likes.some(like =>
                typeof like === 'string' ? like === currentUser._id : like._id === currentUser._id
            );
            setIsLiked(hasLiked);
        }
        setViews(initialViews);

        // Listen for real-time view updates
        const handleViewUpdate = (data) => {
            if (data.projectId === _id) {
                setViews(data.views);
            }
        };

        socket.on('project_viewed', handleViewUpdate);

        return () => {
            socket.off('project_viewed', handleViewUpdate);
        };
    }, [currentUser, owner, likes, initialViews, _id]);

    const handleLike = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (onLike) {
            onLike(_id);
            setIsLiked(!isLiked);
        }
    };

    const handleFollow = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!currentUser) {
            toast.error('Please login to follow users');
            return;
        }

        try {
            if (isFollowing) {
                await userService.unfollowUser(owner._id);
                toast.success(`Unfollowed ${owner.username}`);
            } else {
                await userService.followUser(owner._id);
                toast.success(`Following ${owner.username}`);
            }
            setIsFollowing(!isFollowing);
        } catch (error) {
            toast.error('Failed to update follow status');
        }
    };

    const isOwner = currentUser?._id === owner?._id;

    return (
        <motion.div
            whileHover={{ y: -5 }}
            transition={{ type: "spring", stiffness: 300 }}
        >
            <div className="block bg-bg-card border border-border rounded-lg overflow-hidden transition-all duration-300 hover:shadow-lg hover:border-primary/50 group h-full relative">
                <div className="relative w-full h-40 overflow-hidden bg-bg-tertiary">
                    {media && media.length > 0 && media[0].url ? (
                        <motion.img
                            whileHover={{ scale: 1.05 }}
                            transition={{ duration: 0.5 }}
                            src={getImageUrl(media[0].url)}
                            alt={title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/80 to-secondary/80 text-white text-4xl font-bold">
                            <span>{title.charAt(0)}</span>
                        </div>
                    )}
                </div>
                <div className="p-4">
                    {/* ... rest of the content ... */}
                    <Link to={`/project/${_id}`} className="after:absolute after:inset-0 focus:outline-none">
                        <h3 className="text-lg font-bold text-text-primary mb-1.5 line-clamp-1 group-hover:text-primary transition-colors">
                            {title}
                        </h3>
                    </Link>
                    <p className="text-text-secondary text-sm mb-3 line-clamp-2 leading-relaxed h-10">
                        {description}
                    </p>

                    {techStack && techStack.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-3">
                            {techStack.slice(0, 3).map((tech, index) => (
                                <span key={index} className="px-1.5 py-0.5 text-[10px] font-medium rounded-full bg-primary/10 text-primary border border-primary/20">
                                    {tech}
                                </span>
                            ))}
                            {techStack.length > 3 && (
                                <span className="px-1.5 py-0.5 text-[10px] font-medium rounded-full bg-bg-tertiary text-text-muted border border-border">+{techStack.length - 3}</span>
                            )}
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-3 border-t border-border">
                        <div className="flex items-center gap-2">
                            <Link
                                to={`/profile/${owner?._id}`}
                                className="flex items-center gap-1.5 group/owner relative z-10"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <img
                                    src={getImageUrl(owner?.profilePicture)}
                                    alt={owner?.username}
                                    className="w-6 h-6 rounded-full border border-border group-hover/owner:border-primary transition-colors"
                                />
                                <span className="text-xs font-medium text-text-secondary group-hover/owner:text-primary transition-colors">
                                    {owner?.firstName} {owner?.lastName}
                                </span>
                            </Link>
                            {!isOwner && currentUser && (
                                <button
                                    className={`w-5 h-5 flex items-center justify-center rounded-full border transition-all duration-200 relative z-10 ${isFollowing
                                        ? 'bg-bg-secondary border-border text-text-muted hover:text-error hover:border-error'
                                        : 'border-primary text-primary hover:bg-primary hover:text-white'
                                        }`}
                                    onClick={handleFollow}
                                    title={isFollowing ? 'Unfollow' : 'Follow'}
                                >
                                    {isFollowing ? <FaUserCheck className="text-[10px]" /> : <FaUserPlus className="text-[10px]" />}
                                </button>
                            )}
                        </div>

                        <div className="flex items-start gap-3">
                            <div className="flex flex-col items-end gap-1">
                                <button
                                    className={`flex items-center gap-1 text-xs transition-colors relative z-10 ${isLiked ? 'text-error' : 'text-text-muted hover:text-text-primary'}`}
                                    onClick={handleLike}
                                >
                                    <FaHeart className={isLiked ? "text-xs" : "text-xs"} />
                                    <span>{likes?.length || 0}</span>
                                </button>
                                {likes && likes.length > 0 && likes[0].username && (
                                    <span className="text-[10px] text-text-muted truncate max-w-[120px]">
                                        Liked by <span className="font-medium text-text-secondary">{likes[0].username}</span>
                                        {likes.length > 1 && ` and ${likes.length - 1} others`}
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-1 text-xs text-text-muted pt-0.5">
                                <FaEye className="text-xs" />
                                <span>{views || 0}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        </motion.div >
    );
};

export default ProjectCard;
