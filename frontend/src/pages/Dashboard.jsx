import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { projectService } from '../services/projectService';
import ProjectCard from '../components/ProjectCard';
import { FaPlus, FaChartLine, FaHeart, FaEye } from 'react-icons/fa';

const Dashboard = () => {
    const { user } = useAuth();
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalViews: 0,
        totalLikes: 0,
        totalProjects: 0
    });

    useEffect(() => {
        if (user) {
            fetchUserProjects();
        }
    }, [user]);

    const fetchUserProjects = async () => {
        try {
            const data = await projectService.getUserProjects(user._id);
            setProjects(data);

            // Calculate stats
            const totalViews = data.reduce((acc, curr) => acc + (curr.views || 0), 0);
            const totalLikes = data.reduce((acc, curr) => acc + (curr.likes?.length || 0), 0);

            setStats({
                totalViews,
                totalLikes,
                totalProjects: data.length
            });
        } catch (error) {
            console.error('Error fetching projects:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-text-primary">Dashboard</h1>
                <Link
                    to="/create-project"
                    className="flex items-center space-x-2 bg-primary text-white px-4 py-2 rounded-md hover:bg-primary-dark transition-colors"
                >
                    <FaPlus />
                    <span>New Project</span>
                </Link>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-bg-card border border-border p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-text-secondary font-medium">Total Projects</h3>
                        <div className="p-3 bg-primary/10 rounded-full text-primary">
                            <FaChartLine size={20} />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.totalProjects}</p>
                </div>
                <div className="bg-bg-card border border-border p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-text-secondary font-medium">Total Views</h3>
                        <div className="p-3 bg-blue-500/10 rounded-full text-blue-500">
                            <FaEye size={20} />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.totalViews}</p>
                </div>
                <div className="bg-bg-card border border-border p-6 rounded-lg shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-text-secondary font-medium">Total Likes</h3>
                        <div className="p-3 bg-red-500/10 rounded-full text-red-500">
                            <FaHeart size={20} />
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-text-primary">{stats.totalLikes}</p>
                </div>
            </div>

            {/* Projects Section */}
            <h2 className="text-2xl font-bold text-text-primary mb-6">Your Projects</h2>
            {projects.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {projects.map(project => (
                        <ProjectCard key={project._id} project={project} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 bg-bg-card border border-border rounded-lg">
                    <p className="text-text-secondary mb-4">You haven't created any projects yet.</p>
                    <Link
                        to="/create-project"
                        className="text-primary hover:underline font-medium"
                    >
                        Create your first project
                    </Link>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
