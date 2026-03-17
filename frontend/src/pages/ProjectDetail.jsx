import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { socialService } from '../services/socialService';
import socket from '../services/socket';
import { toast } from 'react-toastify';
import { FaHeart, FaShare, FaEye, FaGithub, FaExternalLinkAlt, FaRegComment, FaEdit, FaTrash, FaEllipsisV } from 'react-icons/fa';
import { formatDistanceToNow } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import LikesModal from '../components/LikesModal';
import ShareDropdown from '../components/ShareDropdown';

const ProjectDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [project, setProject] = useState(null);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(true);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showMobileMenu, setShowMobileMenu] = useState(false);
    const [showLikesModal, setShowLikesModal] = useState(false);
    const [showShareModal, setShowShareModal] = useState(false);
    const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
    const { user } = useAuth();
    const hasViewed = useRef(false);

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    useEffect(() => {
        fetchProject();
        fetchComments();

        // Increment view count only once
        if (!hasViewed.current) {
            projectService.viewProject(id);
            hasViewed.current = true;
        }

        // Listen for real-time view updates
        const handleViewUpdate = (data) => {
            if (data.projectId === id) {
                setProject(prev => prev ? { ...prev, views: data.views } : null);
            }
        };

        socket.on('project_viewed', handleViewUpdate);

        return () => {
            socket.off('project_viewed', handleViewUpdate);
        };
    }, [id]);

    const fetchProject = async () => {
        try {
            const data = await projectService.getProject(id);
            setProject(data);
        } catch (error) {
            toast.error('Failed to load project');
        } finally {
            setLoading(false);
        }
    };

    const fetchComments = async () => {
        try {
            const data = await socialService.getComments(id);
            setComments(data);
        } catch (error) {
            console.error('Failed to load comments');
        }
    };

    const handleLike = async () => {
        try {
            await projectService.likeProject(id);
            fetchProject();
        } catch (error) {
            toast.error('Failed to like project');
        }
    };

    const handleShare = async () => {
        try {
            await projectService.shareProject(id);
            toast.success('Project shared!');
            fetchProject();
        } catch (error) {
            toast.error('Failed to share project');
        }
    };

    const handleAddComment = async (e) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        try {
            await socialService.addComment(id, { content: newComment });
            setNewComment('');
            fetchComments();
            toast.success('Comment added!');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to add comment');
        }
    };

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm('Are you sure you want to delete this comment?')) return;

        try {
            await socialService.deleteComment(commentId);
            setComments(comments.filter(c => c._id !== commentId));
            toast.success('Comment deleted');
        } catch (error) {
            toast.error('Failed to delete comment');
        }
    };

    const handleDelete = async () => {
        try {
            await projectService.deleteProject(id);
            toast.success('Project deleted successfully');
            navigate('/dashboard');
        } catch (error) {
            toast.error('Failed to delete project');
        }
    };

    const handleEdit = () => {
        navigate(`/create-project?edit=${id}`);
    };

    // Check if current user is the project owner (handle both _id and id)
    const isOwner = user && project && project.owner && (
        (user._id && user._id.toString() === project.owner._id?.toString()) ||
        (user.id && user.id.toString() === project.owner._id?.toString())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!project) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)] text-text-secondary">
                Project not found
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-64px)] py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-start justify-between mb-2">
                        <h1 className="text-3xl md:text-4xl font-bold text-text-primary">{project.title}</h1>
                        {isOwner && (
                            <div className="relative">
                                {/* Desktop Actions */}
                                <div className="hidden md:flex items-center gap-3">
                                    <button
                                        onClick={handleEdit}
                                        className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-all duration-300 shadow-sm bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 hover:shadow-blue-500/10 hover:-translate-y-0.5"
                                    >
                                        <FaEdit />
                                        <span>Edit</span>
                                    </button>
                                    <button
                                        onClick={() => setShowDeleteModal(true)}
                                        className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-xl border transition-all duration-300 shadow-sm bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-red-500/50 hover:text-red-600 dark:hover:text-red-400 hover:shadow-red-500/10 hover:-translate-y-0.5"
                                    >
                                        <FaTrash />
                                        <span>Delete</span>
                                    </button>
                                </div>

                                {/* Mobile Actions */}
                                <div className="md:hidden">
                                    <button
                                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                                        className="p-2 text-text-secondary hover:bg-bg-hover rounded-full transition-colors"
                                    >
                                        <FaEllipsisV className="text-xl" />
                                    </button>

                                    {/* Mobile Dropdown */}
                                    {showMobileMenu && (
                                        <>
                                            <div
                                                className="fixed inset-0 z-10"
                                                onClick={() => setShowMobileMenu(false)}
                                            />
                                            <div className="absolute right-0 top-full mt-2 w-48 bg-bg-card border border-border rounded-xl shadow-xl z-20 py-2 animate-in fade-in zoom-in-95 duration-200">
                                                <button
                                                    onClick={() => {
                                                        handleEdit();
                                                        setShowMobileMenu(false);
                                                    }}
                                                    className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm font-medium text-text-secondary hover:bg-bg-hover hover:text-blue-500 transition-colors"
                                                >
                                                    <FaEdit /> Edit Project
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setShowDeleteModal(true);
                                                        setShowMobileMenu(false);
                                                    }}
                                                    className="w-full text-left px-4 py-3 flex items-center gap-3 text-sm font-medium text-text-secondary hover:bg-bg-hover hover:text-red-500 transition-colors"
                                                >
                                                    <FaTrash /> Delete Project
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-secondary">
                        <img
                            src={getImageUrl(project.owner?.profilePicture)}
                            alt={project.owner?.username}
                            className="w-6 h-6 rounded-full border border-border"
                        />
                        <span className="font-medium text-text-primary">{project.owner?.username}</span>
                        <span>•</span>
                        <span>{formatDistanceToNow(new Date(project.createdAt), { addSuffix: true })}</span>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column: Media & Description */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Live Preview / Media */}
                        <div className="bg-bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                            {project.liveUrl && project.projectType === 'website' ? (
                                <div className={`w-full relative bg-bg-tertiary ${project.isResponsive ? 'aspect-[9/16] md:aspect-video' : 'aspect-video'}`}>
                                    <iframe
                                        src={project.liveUrl}
                                        title={project.title}
                                        className="absolute inset-0 w-full h-full border-0 thin-scrollbar"
                                        sandbox="allow-scripts allow-same-origin"
                                    />
                                </div>
                            ) : project.media && project.media.length > 0 ? (
                                <div className="aspect-video w-full bg-bg-secondary relative group">
                                    <img
                                        src={getImageUrl(project.media[currentMediaIndex]?.url)}
                                        alt={`${project.title} - Screenshot ${currentMediaIndex + 1}`}
                                        className="w-full h-full object-contain"
                                    />

                                    {/* Navigation Arrows */}
                                    {project.media.length > 1 && (
                                        <>
                                            <button
                                                onClick={() => setCurrentMediaIndex((prev) =>
                                                    prev === 0 ? project.media.length - 1 : prev - 1
                                                )}
                                                className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                                                title="Previous image"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                                                </svg>
                                            </button>
                                            <button
                                                onClick={() => setCurrentMediaIndex((prev) =>
                                                    prev === project.media.length - 1 ? 0 : prev + 1
                                                )}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/70"
                                                title="Next image"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </button>
                                        </>
                                    )}

                                    {/* Image Indicators */}
                                    {project.media.length > 1 && (
                                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                            {project.media.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={() => setCurrentMediaIndex(idx)}
                                                    className={`w-2 h-2 rounded-full transition-all ${idx === currentMediaIndex
                                                        ? 'bg-white w-6'
                                                        : 'bg-white/50 hover:bg-white/75'
                                                        }`}
                                                    title={`View screenshot ${idx + 1}`}
                                                />
                                            ))}
                                        </div>
                                    )}

                                    {/* Image Counter */}
                                    {project.media.length > 1 && (
                                        <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded-md text-xs font-medium">
                                            {currentMediaIndex + 1} / {project.media.length}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="aspect-video w-full flex items-center justify-center bg-bg-tertiary text-text-muted">
                                    No live preview available
                                </div>
                            )}

                            {/* Action Bar */}
                            <div className="flex items-center justify-between p-4 border-t border-border bg-bg-card">
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={handleLike}
                                        className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-bg-hover text-text-secondary hover:text-error transition-colors"
                                    >
                                        <FaHeart className={project.likes?.some(l => l._id === user?._id) ? "text-error" : ""} />
                                    </button>
                                    <LikesModal
                                        isOpen={showLikesModal}
                                        onClose={() => setShowLikesModal(false)}
                                        users={project.likes || []}
                                    />
                                    <button
                                        onClick={() => setShowLikesModal(true)}
                                        className="text-sm font-medium text-text-secondary hover:text-primary hover:underline cursor-pointer"
                                    >
                                        {project.likes?.length || 0} likes
                                    </button>

                                    <div className="relative">
                                        <button
                                            onClick={() => setShowShareModal(!showShareModal)}
                                            className={`flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-bg-hover transition-colors ${showShareModal ? 'text-primary' : 'text-text-secondary hover:text-primary'}`}
                                        >
                                            <FaShare />
                                            <span className="text-sm font-medium">{project.shares || 0}</span>
                                        </button>
                                        <ShareDropdown
                                            isOpen={showShareModal}
                                            onClose={() => setShowShareModal(false)}
                                            project={project}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 px-3 py-1.5 text-text-muted">
                                        <FaEye />
                                        <span className="text-sm font-medium">{project.views || 0}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    {project.githubRepo && (
                                        <a
                                            href={project.githubRepo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 text-text-secondary hover:text-primary transition-colors"
                                            title="View Code"
                                        >
                                            <FaGithub className="text-xl" />
                                        </a>
                                    )}
                                    {project.liveUrl && (
                                        <a
                                            href={project.liveUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="p-2 text-text-secondary hover:text-primary transition-colors"
                                            title="Open Live Site"
                                        >
                                            <FaExternalLinkAlt className="text-lg" />
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="prose dark:prose-invert max-w-none">
                            <h3 className="text-xl font-bold text-text-primary mb-3">About this project</h3>
                            <p className="text-text-secondary leading-relaxed whitespace-pre-wrap">
                                {project.description}
                            </p>
                        </div>

                        {/* Comments Section */}
                        <div className="pt-8 border-t border-border">
                            <h3 className="text-xl font-bold text-text-primary mb-6 flex items-center gap-2">
                                <FaRegComment /> Comments ({comments.length})
                            </h3>

                            {/* Comment Form */}
                            <form onSubmit={handleAddComment} className="mb-8 flex gap-4">
                                <img
                                    src={getImageUrl(user?.profilePicture)}
                                    alt={user?.username}
                                    className="w-10 h-10 rounded-full border border-border hidden sm:block"
                                />
                                <div className="flex-1">
                                    <textarea
                                        className="w-full p-3 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none min-h-[80px] text-sm"
                                        placeholder="Add a comment..."
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                    />
                                    <div className="flex justify-end mt-2">
                                        <button
                                            type="submit"
                                            className="px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:bg-primary-dark transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                            disabled={!newComment.trim()}
                                        >
                                            Post Comment
                                        </button>
                                    </div>
                                </div>
                            </form>

                            {/* Comments List */}
                            <div className="space-y-6">
                                {comments.map((comment) => (
                                    <div key={comment._id} className="flex gap-4">
                                        <Link to={`/profile/${comment.user?._id}`}>
                                            <img
                                                src={getImageUrl(comment.user?.profilePicture)}
                                                alt={comment.user?.username}
                                                className="w-10 h-10 rounded-full border border-border object-cover"
                                            />
                                        </Link>
                                        <div className="flex-1">
                                            <div className="bg-bg-secondary rounded-lg p-3 rounded-tl-none">
                                                <div className="flex items-center justify-between mb-1">
                                                    <Link to={`/profile/${comment.user?._id}`} className="font-semibold text-sm text-text-primary hover:text-primary transition-colors">
                                                        {comment.user?.username}
                                                    </Link>
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs text-text-muted">
                                                            {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
                                                        </span>
                                                        {user && user._id === comment.user?._id && (
                                                            <button
                                                                onClick={() => handleDeleteComment(comment._id)}
                                                                className="text-text-secondary hover:text-error transition-colors p-1"
                                                                title="Delete comment"
                                                            >
                                                                <FaTrash size={12} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <p className="text-sm text-text-secondary">{comment.content}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Tech Stack & Sidebar Info */}
                    <div className="space-y-6">
                        {/* Tech Stack Card */}
                        <div className="bg-bg-card border border-border rounded-lg p-5 shadow-sm">
                            <h3 className="font-bold text-text-primary mb-4">Tech Stack</h3>
                            <div className="flex flex-wrap gap-2">
                                {project.techStack?.map((tech, index) => (
                                    <span key={index} className="px-2.5 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary border border-primary/20">
                                        {tech}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Owner Card */}
                        <div className="bg-bg-card border border-border rounded-lg p-5 shadow-sm">
                            <h3 className="font-bold text-text-primary mb-4">Creator</h3>
                            <Link to={`/profile/${project.owner?._id}`} className="flex items-center gap-3 group">
                                <img
                                    src={getImageUrl(project.owner?.profilePicture)}
                                    alt={project.owner?.username}
                                    className="w-12 h-12 rounded-full border-2 border-border group-hover:border-primary transition-colors"
                                />
                                <div>
                                    <div className="font-semibold text-text-primary group-hover:text-primary transition-colors">{project.owner?.username}</div>
                                    <div className="text-xs text-text-muted">View Profile</div>
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Delete Confirmation Modal */}
                {showDeleteModal && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowDeleteModal(false)}>
                        <div className="bg-bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <h3 className="text-xl font-bold text-text-primary mb-2">Delete Project</h3>
                            <p className="text-text-secondary mb-6">
                                Are you sure you want to delete this project? This action cannot be undone.
                            </p>
                            <div className="flex gap-3 justify-end">
                                <button
                                    onClick={() => setShowDeleteModal(false)}
                                    className="px-4 py-2 bg-bg-secondary text-text-primary rounded-lg hover:bg-bg-hover transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        handleDelete();
                                    }}
                                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-md"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default ProjectDetail;
