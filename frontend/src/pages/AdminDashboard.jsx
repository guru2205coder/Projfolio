import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { toast } from 'react-toastify';
import { FaUser, FaProjectDiagram, FaFileAlt, FaTrash, FaEdit, FaSave, FaPlus, FaCamera } from 'react-icons/fa';
import ImageCropper from '../components/ImageCropper';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('users');
    const [stats, setStats] = useState({ users: 0, projects: 0, comments: 0 });
    const [loading, setLoading] = useState(true);

    // Data states
    const [users, setUsers] = useState([]);
    const [projects, setProjects] = useState([]);
    const [userSearch, setUserSearch] = useState('');
    const [projectSearch, setProjectSearch] = useState('');
    const [aboutContent, setAboutContent] = useState({
        title: '',
        description: '',
        purpose: '',
        developers: [], // Array of developer objects
        contactInfo: ''
    });

    // Image Cropper State
    const [cropImage, setCropImage] = useState(null);
    const [currentDevIndex, setCurrentDevIndex] = useState(null);

    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Redirect if not admin
        if (user && user.role !== 'admin') {
            navigate('/dashboard');
        } else {
            fetchStats();
            // Immediate fetch for tab change
            fetchData();
        }
    }, [user, activeTab]);

    // Debounce search
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (activeTab === 'users' || activeTab === 'projects') {
                fetchData();
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [userSearch, projectSearch]);

    const fetchStats = async () => {
        try {
            const res = await api.get('/admin/stats');
            setStats(res.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            if (activeTab === 'users') {
                const res = await api.get('/admin/users', { params: { search: userSearch } });
                setUsers(res.data.users);
            } else if (activeTab === 'projects') {
                const res = await api.get('/admin/projects', { params: { search: projectSearch } });
                setProjects(res.data.projects);
            } else if (activeTab === 'content') {
                const res = await api.get('/admin/about');
                const data = res.data;
                // Handle transition from single developer to developers array
                let devs = data.content?.developers || [];
                if (!devs.length && data.content?.developer) {
                    devs = [data.content.developer];
                }

                setAboutContent({
                    title: data.title || '',
                    description: data.description || '',
                    purpose: data.content?.purpose || '',
                    developers: devs,
                    contactInfo: data.content?.contactInfo || ''
                });
            }
        } catch (error) {
            toast.error('Failed to fetch data');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleUpdate = async (userId, newRole) => {
        try {
            await api.put(`/admin/users/${userId}/role`, { role: newRole });
            setUsers(users.map(u => u._id === userId ? { ...u, role: newRole } : u));
            toast.success('User role updated successfully');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user role');
        }
    };

    const handleDeleteUser = async (id) => {
        if (window.confirm('Are you sure you want to delete this user? This will also delete their projects, comments, and remove likes.')) {
            try {
                await api.delete(`/admin/users/${id}`);
                setUsers(users.filter(u => u._id !== id));
                toast.success('User and data deleted successfully');
                fetchStats();
            } catch (error) {
                toast.error('Failed to delete user');
            }
        }
    };

    const handleDeleteProject = async (id) => {
        if (window.confirm('Are you sure you want to delete this project?')) {
            try {
                await api.delete(`/admin/projects/${id}`);
                setProjects(projects.filter(p => p._id !== id));
                toast.success('Project deleted successfully');
                fetchStats();
            } catch (error) {
                toast.error('Failed to delete project');
            }
        }
    };

    const handleContentUpdate = async (e) => {
        e.preventDefault();
        try {
            await api.put('/admin/about', aboutContent);
            toast.success('About page content updated!');
        } catch (error) {
            toast.error('Failed to update content');
        }
    };

    const handleDeveloperChange = (index, field, value) => {
        const newDevs = [...aboutContent.developers];
        newDevs[index] = { ...newDevs[index], [field]: value };
        setAboutContent({ ...aboutContent, developers: newDevs });
    };

    const handleSocialChange = (index, platform, value) => {
        const newDevs = [...aboutContent.developers];
        newDevs[index] = {
            ...newDevs[index],
            social: { ...newDevs[index].social, [platform]: value }
        };
        setAboutContent({ ...aboutContent, developers: newDevs });
    };

    const addDeveloper = () => {
        setAboutContent({
            ...aboutContent,
            developers: [
                ...aboutContent.developers,
                { name: '', role: '', bio: '', image: '', social: { github: '', linkedin: '', email: '' } }
            ]
        });
    };

    const removeDeveloper = (index) => {
        if (window.confirm('Remove this developer?')) {
            const newDevs = aboutContent.developers.filter((_, i) => i !== index);
            setAboutContent({ ...aboutContent, developers: newDevs });
        }
    };

    const handleImageUpload = (index, file) => {
        if (!file) return;

        // Read file for cropper
        const reader = new FileReader();
        reader.onloadend = () => {
            setCropImage(reader.result);
            setCurrentDevIndex(index);
        };
        reader.readAsDataURL(file);
    };

    const handleCropComplete = async (croppedBlob) => {
        if (currentDevIndex === null) return;

        const formData = new FormData();
        // Create a file from the blob
        const file = new File([croppedBlob], "team_member.jpg", { type: "image/jpeg" });
        formData.append('images', file);

        try {
            // Reusing the general upload endpoint
            const res = await api.post('/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            // res.data is array of urls
            const imageUrl = res.data[0];
            handleDeveloperChange(currentDevIndex, 'image', `http://localhost:5000${imageUrl}`);
            toast.success('Image uploaded!');
            setCropImage(null);
            setCurrentDevIndex(null);
        } catch (error) {
            toast.error('Failed to upload image');
        }
    };

    const handleCropCancel = () => {
        setCropImage(null);
        setCurrentDevIndex(null);
    };

    if (loading && !users.length && !projects.length && !aboutContent.title) {
        return <div className="flex justify-center items-center h-screen"><div className="spinner"></div></div>;
    }

    return (
        <div className="min-h-[calc(100vh-64px)] bg-bg-secondary/30 py-8">
            <div className="container mx-auto px-4 max-w-6xl">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-text-primary">Admin Dashboard</h1>
                    <div className="flex gap-4">
                        <div className="bg-bg-card px-4 py-2 rounded-lg border border-border shadow-sm">
                            <span className="text-text-secondary text-sm">Users</span>
                            <p className="text-xl font-bold text-primary">{stats.users}</p>
                        </div>
                        <div className="bg-bg-card px-4 py-2 rounded-lg border border-border shadow-sm">
                            <span className="text-text-secondary text-sm">Projects</span>
                            <p className="text-xl font-bold text-primary">{stats.projects}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-bg-card border border-border rounded-xl shadow-sm overflow-hidden">
                    {/* Tabs */}
                    <div className="flex border-b border-border">
                        <button
                            className={`px-6 py-4 font-medium flex items-center gap-2 ${activeTab === 'users' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'}`}
                            onClick={() => setActiveTab('users')}
                        >
                            <FaUser /> Users
                        </button>
                        <button
                            className={`px-6 py-4 font-medium flex items-center gap-2 ${activeTab === 'projects' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'}`}
                            onClick={() => setActiveTab('projects')}
                        >
                            <FaProjectDiagram /> Projects
                        </button>
                        <button
                            className={`px-6 py-4 font-medium flex items-center gap-2 ${activeTab === 'content' ? 'text-primary border-b-2 border-primary bg-primary/5' : 'text-text-secondary hover:text-text-primary hover:bg-bg-secondary'}`}
                            onClick={() => setActiveTab('content')}
                        >
                            <FaFileAlt /> About Page
                        </button>
                    </div>

                    <div className="p-6">
                        {activeTab === 'users' && (
                            <div className="overflow-x-auto">
                                <div className="mb-4">
                                    <input
                                        type="text"
                                        placeholder="Search users by name or username..."
                                        className="w-full px-4 py-2 border border-border rounded-lg bg-bg-secondary text-text-primary outline-none focus:border-primary"
                                        value={userSearch}
                                        onChange={(e) => setUserSearch(e.target.value)}
                                    />
                                </div>
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-border text-text-secondary text-sm">
                                            <th className="pb-3 pl-2">User</th>
                                            <th className="pb-3">Email</th>
                                            <th className="pb-3">Role</th>
                                            <th className="pb-3">Joined</th>
                                            <th className="pb-3 text-right pr-2">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {users.map(user => (
                                            <tr key={user._id} className="border-b border-border last:border-0 hover:bg-bg-secondary/50">
                                                <td className="py-4 pl-2 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs uppercase overflow-hidden">
                                                        {user.profilePicture ? <img src={`http://localhost:5000${user.profilePicture}`} alt="" className="w-full h-full object-cover" /> : user.username[0]}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-text-primary">{user.firstName} {user.lastName}</p>
                                                        <p className="text-xs text-text-secondary">@{user.username}</p>
                                                    </div>
                                                </td>
                                                <td className="py-4 text-sm text-text-secondary">{user.email}</td>
                                                <td className="py-4">
                                                    <select
                                                        value={user.role}
                                                        onChange={(e) => handleRoleUpdate(user._id, e.target.value)}
                                                        className={`px-2 py-1 rounded-md text-xs font-medium border-none outline-none cursor-pointer ${user.role === 'admin' ? 'bg-primary/10 text-primary' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
                                                    >
                                                        <option value="user">User</option>
                                                        <option value="admin">Admin</option>
                                                    </select>
                                                </td>
                                                <td className="py-4 text-sm text-text-secondary">{new Date(user.createdAt).toLocaleDateString()}</td>
                                                <td className="py-4 text-right pr-2">
                                                    <button
                                                        onClick={() => handleDeleteUser(user._id)}
                                                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                                        title="Delete User"
                                                    >
                                                        <FaTrash size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'projects' && (
                            <div className="overflow-x-auto">
                                <div className="mb-4">
                                    <input
                                        type="text"
                                        placeholder="Search projects by name..."
                                        className="w-full px-4 py-2 border border-border rounded-lg bg-bg-secondary text-text-primary outline-none focus:border-primary"
                                        value={projectSearch}
                                        onChange={(e) => setProjectSearch(e.target.value)}
                                    />
                                </div>
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-border text-text-secondary text-sm">
                                            <th className="pb-3 pl-2">Project</th>
                                            <th className="pb-3">Owner</th>
                                            <th className="pb-3">Views</th>
                                            <th className="pb-3">Likes</th>
                                            <th className="pb-3 text-right pr-2">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {projects.map(project => (
                                            <tr key={project._id} className="border-b border-border last:border-0 hover:bg-bg-secondary/50">
                                                <td className="py-4 pl-2">
                                                    <p className="text-sm font-medium text-text-primary">{project.title}</p>
                                                    <p className="text-xs text-text-secondary truncate max-w-xs">{project.techStack?.join(', ')}</p>
                                                </td>
                                                <td className="py-4 text-sm text-text-secondary">
                                                    {project.owner ? `@${project.owner.username}` : 'Unknown'}
                                                </td>
                                                <td className="py-4 text-sm text-text-secondary">{project.views}</td>
                                                <td className="py-4 text-sm text-text-secondary">{project.likes?.length || 0}</td>
                                                <td className="py-4 text-right pr-2">
                                                    <button
                                                        onClick={() => handleDeleteProject(project._id)}
                                                        className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                                                        title="Delete Project"
                                                    >
                                                        <FaTrash size={14} />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {activeTab === 'content' && (
                            <form onSubmit={handleContentUpdate} className="space-y-6 max-w-3xl">
                                <div>
                                    <h3 className="text-lg font-semibold text-text-primary mb-4 border-b border-border pb-2">Page Header</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-text-secondary mb-1">Page Title</label>
                                            <input
                                                type="text"
                                                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary outline-none focus:border-primary"
                                                value={aboutContent.title}
                                                onChange={(e) => setAboutContent({ ...aboutContent, title: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-text-secondary mb-1">Intro Description</label>
                                            <textarea
                                                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary outline-none focus:border-primary"
                                                rows="3"
                                                value={aboutContent.description}
                                                onChange={(e) => setAboutContent({ ...aboutContent, description: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <h3 className="text-lg font-semibold text-text-primary mb-4 border-b border-border pb-2">Content Sections</h3>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="block text-sm font-medium text-text-secondary mb-1">Our Purpose</label>
                                            <textarea
                                                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary outline-none focus:border-primary"
                                                rows="4"
                                                value={aboutContent.purpose}
                                                onChange={(e) => setAboutContent({ ...aboutContent, purpose: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-4 border-b border-border pb-2">
                                        <h3 className="text-lg font-semibold text-text-primary">Meet the Team</h3>
                                        <button
                                            type="button"
                                            onClick={addDeveloper}
                                            className="text-sm text-primary flex items-center gap-1 hover:underline"
                                        >
                                            <FaPlus /> Add Member
                                        </button>
                                    </div>

                                    <div className="space-y-8">
                                        {aboutContent.developers.map((dev, index) => (
                                            <div key={index} className="bg-bg-secondary/40 p-4 rounded-xl border border-border relative">
                                                <button
                                                    type="button"
                                                    onClick={() => removeDeveloper(index)}
                                                    className="absolute top-2 right-2 text-red-500 hover:bg-red-500/10 p-1.5 rounded-full transition-colors"
                                                    title="Remove"
                                                >
                                                    <FaTrash size={12} />
                                                </button>

                                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                                                    {/* Image Section */}
                                                    <div className="md:col-span-1 flex flex-col items-center">
                                                        <div className="w-24 h-24 rounded-2xl bg-bg-card border border-border overflow-hidden mb-2 relative group">
                                                            {dev.image ? (
                                                                <img src={dev.image} alt="Profile" className="w-full h-full object-cover" />
                                                            ) : (
                                                                <div className="w-full h-full flex items-center justify-center text-text-muted">
                                                                    <FaUser size={24} />
                                                                </div>
                                                            )}
                                                            <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-white">
                                                                <FaCamera />
                                                                <input
                                                                    type="file"
                                                                    accept="image/*"
                                                                    className="hidden"
                                                                    onClick={(e) => (e.target.value = null)} // Clear value to allow re-selection
                                                                    onChange={(e) => handleImageUpload(index, e.target.files[0])}
                                                                />
                                                            </label>
                                                        </div>
                                                        <p className="text-xs text-text-secondary">Profile Image</p>
                                                    </div>

                                                    {/* Details Section */}
                                                    <div className="md:col-span-3 space-y-3">
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div>
                                                                <label className="block text-xs text-text-secondary mb-1">Name</label>
                                                                <input
                                                                    type="text"
                                                                    className="w-full px-3 py-1.5 bg-bg-card border border-border rounded text-text-primary text-sm"
                                                                    value={dev.name}
                                                                    onChange={(e) => handleDeveloperChange(index, 'name', e.target.value)}
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="block text-xs text-text-secondary mb-1">Role</label>
                                                                <input
                                                                    type="text"
                                                                    className="w-full px-3 py-1.5 bg-bg-card border border-border rounded text-text-primary text-sm"
                                                                    value={dev.role}
                                                                    onChange={(e) => handleDeveloperChange(index, 'role', e.target.value)}
                                                                />
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <label className="block text-xs text-text-secondary mb-1">Bio</label>
                                                            <textarea
                                                                className="w-full px-3 py-1.5 bg-bg-card border border-border rounded text-text-primary text-sm"
                                                                rows="2"
                                                                value={dev.bio}
                                                                onChange={(e) => handleDeveloperChange(index, 'bio', e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            <input
                                                                type="text"
                                                                placeholder="GitHub URL"
                                                                className="px-2 py-1 bg-bg-card border border-border rounded text-text-primary text-xs"
                                                                value={dev.social?.github || ''}
                                                                onChange={(e) => handleSocialChange(index, 'github', e.target.value)}
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder="LinkedIn URL"
                                                                className="px-2 py-1 bg-bg-card border border-border rounded text-text-primary text-xs"
                                                                value={dev.social?.linkedin || ''}
                                                                onChange={(e) => handleSocialChange(index, 'linkedin', e.target.value)}
                                                            />
                                                            <input
                                                                type="text"
                                                                placeholder="Email Address"
                                                                className="px-2 py-1 bg-bg-card border border-border rounded text-text-primary text-xs"
                                                                value={dev.social?.email || ''}
                                                                onChange={(e) => handleSocialChange(index, 'email', e.target.value)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-primary text-white font-medium rounded-lg hover:bg-primary-dark transition-colors flex items-center gap-2"
                                >
                                    <FaSave /> Save Changes
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
            {/* Crop Modal */}
            {cropImage && (
                <ImageCropper
                    image={cropImage}
                    aspect={1} // Square aspect ratio for team members
                    onCropComplete={handleCropComplete}
                    onCancel={handleCropCancel}
                />
            )}
        </div>
    );
};

export default AdminDashboard;
