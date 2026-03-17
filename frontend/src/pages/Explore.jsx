import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { userService } from '../services/userService';
import ProjectCard from '../components/ProjectCard';
import { toast } from 'react-toastify';
import { FaSearch, FaUser, FaProjectDiagram, FaChevronDown, FaChevronUp, FaTimes } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { TECH_STACKS } from '../utils/constants';

const Explore = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [projects, setProjects] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
    const [techStack, setTechStack] = useState(searchParams.get('tech') ? searchParams.get('tech').split(',') : []);
    const [activeTab, setActiveTab] = useState('projects'); // 'projects' or 'people'
    const [isTechStackOpen, setIsTechStackOpen] = useState(false);
    const techStackRef = useRef(null);
    const { user: currentUser } = useAuth();

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (techStackRef.current && !techStackRef.current.contains(event.target)) {
                setIsTechStackOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        const query = searchParams.get('q');
        const tech = searchParams.get('tech');

        setSearchQuery(query || '');
        setTechStack(tech ? tech.split(',') : []);

        handleSearch(query || '', tech || '');
    }, [searchParams]);

    const handleSearch = async (query, tech) => {
        setLoading(true);
        try {
            // Fetch both projects and users in parallel
            const [projectsData, usersData] = await Promise.all([
                projectService.searchProjects({ q: query, tech: tech }),
                query ? userService.searchUsers(query) : Promise.resolve([])
            ]);

            setProjects(projectsData);
            setUsers(usersData);
        } catch (error) {
            toast.error('Failed to search');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const params = {};
        if (searchQuery.trim()) params.q = searchQuery;
        if (techStack.length > 0) params.tech = techStack.join(',');
        setSearchParams(params);

        if (!searchQuery.trim() && techStack.length === 0) {
            handleSearch('', '');
        }
    };

    const handleTechStackToggle = (tech) => {
        setTechStack(prev => {
            if (prev.includes(tech)) {
                return prev.filter(t => t !== tech);
            } else {
                return [...prev, tech];
            }
        });
    };

    // Helper function to get full image URL
    const getImageUrl = (url) => {
        if (!url) return 'https://via.placeholder.com/150';
        if (url.startsWith('http')) return url;
        return `http://localhost:5000${url}`;
    };

    return (
        <div className="min-h-[calc(100vh-64px)] py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-text-primary mb-6">Explore</h1>

                    {/* Search Form */}
                    <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 mb-8">
                        <div className="relative flex-1">
                            <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" />
                            <input
                                type="text"
                                className="w-full pl-11 pr-4 py-3 bg-bg-card border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted shadow-sm"
                                placeholder="Search projects, people, tags..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="w-full md:w-1/3 relative" ref={techStackRef}>
                            <div
                                onClick={() => setIsTechStackOpen(!isTechStackOpen)}
                                className="w-full px-4 py-3 bg-bg-card border border-border rounded-lg cursor-pointer flex justify-between items-center shadow-sm"
                            >
                                <div className="flex flex-wrap gap-2 overflow-hidden max-h-[24px]">
                                    {techStack.length > 0 ? (
                                        techStack.map(tech => (
                                            <span key={tech} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full border border-primary/20 whitespace-nowrap">
                                                {tech}
                                            </span>
                                        ))
                                    ) : (
                                        <span className="text-text-muted">Filter by Tech Stack</span>
                                    )}
                                </div>
                                {isTechStackOpen ? <FaChevronUp className="text-text-secondary text-xs flex-shrink-0" /> : <FaChevronDown className="text-text-secondary text-xs flex-shrink-0" />}
                            </div>

                            {isTechStackOpen && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-bg-card border border-border rounded-lg shadow-xl z-50 max-h-96 overflow-y-auto p-4">
                                    {Object.entries(TECH_STACKS).map(([category, techs]) => (
                                        <div key={category} className="mb-4 last:mb-0">
                                            <h3 className="text-xs font-semibold text-text-secondary uppercase mb-2 sticky top-0 bg-bg-card py-1">{category}</h3>
                                            <div className="flex flex-wrap gap-2">
                                                {techs.map(tech => (
                                                    <button
                                                        key={tech}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleTechStackToggle(tech);
                                                        }}
                                                        className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${techStack.includes(tech)
                                                            ? 'bg-primary text-white border-primary shadow-sm'
                                                            : 'bg-bg-secondary text-text-secondary border-border hover:border-primary/50'
                                                            }`}
                                                    >
                                                        {tech}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                        <button type="submit" className="btn btn-primary px-8">
                            Search
                        </button>
                    </form>

                    {/* Tabs */}
                    <div className="flex border-b border-border mb-8">
                        <button
                            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'projects'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-text-secondary hover:text-text-primary'
                                }`}
                            onClick={() => setActiveTab('projects')}
                        >
                            <FaProjectDiagram /> Projects
                            <span className="bg-bg-secondary text-text-secondary px-2 py-0.5 rounded-full text-xs">
                                {projects.length}
                            </span>
                        </button>
                        <button
                            className={`flex items-center gap-2 px-6 py-3 font-medium text-sm transition-colors border-b-2 ${activeTab === 'people'
                                ? 'border-primary text-primary'
                                : 'border-transparent text-text-secondary hover:text-text-primary'
                                }`}
                            onClick={() => setActiveTab('people')}
                        >
                            <FaUser /> People
                            <span className="bg-bg-secondary text-text-secondary px-2 py-0.5 rounded-full text-xs">
                                {users.length}
                            </span>
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="spinner"></div>
                    </div>
                ) : (
                    <>
                        {/* Projects Tab */}
                        {activeTab === 'projects' && (
                            projects.length === 0 ? (
                                <div className="text-center py-12 bg-bg-card rounded-lg border border-border shadow-sm">
                                    <h3 className="text-lg font-medium text-text-primary mb-2">No projects found</h3>
                                    <p className="text-text-secondary text-sm">Try adjusting your search terms</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {projects.map((project) => (
                                        <ProjectCard key={project._id} project={project} />
                                    ))}
                                </div>
                            )
                        )}

                        {/* People Tab */}
                        {activeTab === 'people' && (
                            users.length === 0 ? (
                                <div className="text-center py-12 bg-bg-card rounded-lg border border-border shadow-sm">
                                    <h3 className="text-lg font-medium text-text-primary mb-2">No people found</h3>
                                    <p className="text-text-secondary text-sm">Try searching for a username or bio keyword</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {users.map((user) => (
                                        <div key={user._id} className="bg-bg-card border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col items-center text-center">
                                            <Link to={`/profile/${user._id}`}>
                                                <img
                                                    src={getImageUrl(user.profilePicture)}
                                                    alt={user.username}
                                                    className="w-20 h-20 rounded-full border-2 border-border mb-4 object-cover hover:border-primary transition-colors"
                                                />
                                            </Link>
                                            <Link to={`/profile/${user._id}`} className="text-lg font-bold text-text-primary hover:text-primary transition-colors mb-1">
                                                {user.firstName} {user.lastName}
                                            </Link>
                                            <p className="text-xs text-text-muted mb-2">@{user.username}</p>
                                            <p className="text-sm text-text-secondary mb-4 line-clamp-2 min-h-[2.5em]">
                                                {user.bio || 'No bio available'}
                                            </p>
                                            <div className="flex gap-4 text-xs text-text-muted mb-4">
                                                <span>{user.followers?.length || 0} Followers</span>
                                            </div>
                                            <Link
                                                to={`/profile/${user._id}`}
                                                className="mt-auto w-full py-2 px-4 bg-bg-secondary text-text-primary rounded-md text-sm font-medium hover:bg-bg-hover transition-colors"
                                            >
                                                View Profile
                                            </Link>
                                        </div>
                                    ))}
                                </div>
                            )
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default Explore;
