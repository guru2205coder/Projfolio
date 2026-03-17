import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { userService } from '../services/userService';
import { projectService } from '../services/projectService';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import ProfilePictureUpload from '../components/ProfilePictureUpload';
import { toast } from 'react-toastify';
import { FaMapMarkerAlt, FaGlobe, FaGithub } from 'react-icons/fa';

const Profile = () => {
    const { id } = useParams();
    const { user: currentUser } = useAuth();
    const [user, setUser] = useState(null);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isFollowing, setIsFollowing] = useState(false);

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    useEffect(() => {
        fetchProfile();
        fetchProjects();
    }, [id]);

    const fetchProfile = async () => {
        try {
            const data = await userService.getProfile(id);
            setUser(data);
            // Check if current user is in the followers list (handle both _id and id)
            const currentUserId = currentUser?._id || currentUser?.id;
            setIsFollowing(data.followers?.some(f => f._id === currentUserId || f.id === currentUserId));
        } catch (error) {
            toast.error('Failed to load profile');
        } finally {
            setLoading(false);
        }
    };

    const fetchProjects = async () => {
        try {
            const data = await projectService.getUserProjects(id);
            setProjects(data);
        } catch (error) {
            console.error('Failed to load projects');
        }
    };

    const handleFollow = async () => {
        try {
            if (isFollowing) {
                await userService.unfollowUser(id);
                toast.success('Unfollowed user');
            } else {
                await userService.followUser(id);
                toast.success('Following user');
            }
            setIsFollowing(!isFollowing);
            fetchProfile();
        } catch (error) {
            toast.error('Failed to update follow status');
        }
    };

    const handleProfilePictureUpdate = (updatedUser) => {
        setUser(updatedUser);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
                <div className="spinner"></div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-56px)] text-text-secondary">
                User not found
            </div>
        );
    }

    const isOwnProfile = (currentUser?._id === id || currentUser?.id === id);

    return (
        <div className="min-h-[calc(100vh-56px)] py-8">
            <div className="container mx-auto px-4 max-w-5xl">
                <div className="bg-bg-card border border-border rounded-lg p-6 mb-8 shadow-sm">
                    <div className="flex flex-col md:flex-row items-start gap-6">
                        <div className="relative">
                            <img
                                src={getImageUrl(user.profilePicture)}
                                alt={user.username}
                                className="w-24 h-24 rounded-full border-2 border-border object-cover"
                            />
                            {isOwnProfile && (
                                <ProfilePictureUpload
                                    userId={id}
                                    currentPicture={user.profilePicture}
                                    onUploadSuccess={handleProfilePictureUpdate}
                                />
                            )}
                        </div>
                        <div className="flex-1 w-full">
                            <div className="flex flex-wrap items-center gap-3 mb-3">
                                <h1 className="text-2xl font-bold text-text-primary">{user.firstName} {user.lastName}</h1>
                                <span className="text-sm text-text-muted">@{user.username}</span>
                                {!isOwnProfile && (
                                    <button
                                        onClick={handleFollow}
                                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${isFollowing ? 'bg-bg-secondary text-text-secondary hover:bg-bg-hover' : 'bg-primary text-white hover:bg-primary-dark'}`}
                                    >
                                        {isFollowing ? 'Unfollow' : 'Follow'}
                                    </button>
                                )}
                            </div>

                            {user.bio && (
                                <p className="text-text-secondary text-sm mb-4 max-w-xl leading-relaxed">
                                    {user.bio}
                                </p>
                            )}

                            <div className="flex flex-wrap gap-4 text-text-muted text-xs mb-4">
                                {user.location && (
                                    <span className="flex items-center gap-1.5">
                                        <FaMapMarkerAlt /> {user.location}
                                    </span>
                                )}
                                {user.website && (
                                    <a
                                        href={user.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 hover:text-primary transition-colors"
                                    >
                                        <FaGlobe /> Website
                                    </a>
                                )}
                                {user.githubUsername && (
                                    <a
                                        href={`https://github.com/${user.githubUsername}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-1.5 hover:text-primary transition-colors"
                                    >
                                        <FaGithub /> {user.githubUsername}
                                    </a>
                                )}
                            </div>

                            <div className="flex gap-6 pt-4 border-t border-border">
                                <div className="text-center">
                                    <strong className="block text-lg text-text-primary">{projects.length}</strong>
                                    <span className="text-xs text-text-muted">Projects</span>
                                </div>
                                <div className="text-center">
                                    <strong className="block text-lg text-text-primary">{user.followers?.length || 0}</strong>
                                    <span className="text-xs text-text-muted">Followers</span>
                                </div>
                                <div className="text-center">
                                    <strong className="block text-lg text-text-primary">{user.following?.length || 0}</strong>
                                    <span className="text-xs text-text-muted">Following</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <h2 className="text-xl font-bold mb-4 text-text-primary">Projects</h2>
                {projects.length === 0 ? (
                    <div className="text-center py-10 bg-bg-card rounded-lg border border-border shadow-sm">
                        <p className="text-text-secondary text-sm">No projects yet</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {projects.map((project) => (
                            <ProjectCard key={project._id} project={project} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
