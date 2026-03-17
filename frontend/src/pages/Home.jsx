import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import ProjectCard from '../components/ProjectCard';
import { toast } from 'react-toastify';

const Home = () => {
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        fetchFeed();
    }, [page]);

    const fetchFeed = async () => {
        try {
            const data = await projectService.getFeed(page, 12);
            if (page === 1) {
                setProjects(data.projects);
            } else {
                setProjects((prev) => [...prev, ...data.projects]);
            }
            setHasMore(page < data.totalPages);
        } catch (error) {
            toast.error('Failed to load projects');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (projectId) => {
        try {
            await projectService.likeProject(projectId);
            // Update local state
            setProjects((prev) =>
                prev.map((p) =>
                    p._id === projectId
                        ? {
                            ...p,
                            likes: p.likes?.some(l => (l._id || l) === user._id)
                                ? p.likes.filter(l => (l._id || l) !== user._id) // Remove like
                                : [...(p.likes || []), { _id: user._id, username: user.username }] // Add like
                        }
                        : p
                )
            );
        } catch (error) {
            toast.error('Failed to like project');
        }
    };

    const loadMore = () => {
        setPage((prev) => prev + 1);
    };

    if (loading && page === 1) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-56px)] py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="text-center mb-10 animate-fade-in">
                    <h1 className="text-3xl md:text-4xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                        Discover Amazing Projects
                    </h1>
                    <p className="text-base text-text-secondary max-w-xl mx-auto">
                        Explore projects from developers around the world, share your work, and get inspired.
                    </p>
                </div>

                {projects.length === 0 ? (
                    <div className="text-center py-12 bg-bg-card rounded-lg border border-border shadow-sm">
                        <h3 className="text-lg font-bold mb-2">No projects yet</h3>
                        <p className="text-text-secondary text-sm">Follow users or upload your first project to get started!</p>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {projects.map((project) => (
                                <ProjectCard
                                    key={project._id}
                                    project={project}
                                    onLike={handleLike}
                                />
                            ))}
                        </div>

                        {hasMore && (
                            <div className="flex justify-center mt-10">
                                <button onClick={loadMore} className="btn btn-outline px-6 py-2 text-sm">
                                    Load More
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Home;
