import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { toast } from 'react-toastify';
import { FaCloudUploadAlt, FaTimes, FaImage, FaChevronDown, FaChevronUp, FaMagic } from 'react-icons/fa';
import api from '../services/api'; // Import api instance for upload

import { TECH_STACKS } from '../utils/constants';

const CreateProject = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const editId = searchParams.get('edit');
    const isEditMode = Boolean(editId);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        projectType: 'website',
        liveUrl: '',
        githubRepo: '',
        techStack: [],
        tags: '',
        contributionsNeeded: [],
        isPublic: true,
        isResponsive: false,
    });
    const [mediaItems, setMediaItems] = useState([]); // { url, file, isExisting }
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(isEditMode);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isTechStackOpen, setIsTechStackOpen] = useState(false);
    const techStackRef = useRef(null);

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

    // Fetch project data if in edit mode
    useEffect(() => {
        if (isEditMode && editId) {
            fetchProjectData(editId);
        }
    }, [editId, isEditMode]);

    const fetchProjectData = async (projectId) => {
        try {
            const project = await projectService.getProject(projectId);
            setFormData({
                title: project.title || '',
                description: project.description || '',
                projectType: project.projectType || 'website',
                liveUrl: project.liveUrl || '',
                githubRepo: project.githubRepo || '',
                techStack: project.techStack || [],
                tags: project.tags?.join(', ') || '',
                contributionsNeeded: project.contributionsNeeded || [],
                isPublic: project.isPublic !== undefined ? project.isPublic : true,
                isResponsive: project.isResponsive || false,
            });
            // Set existing media
            if (project.media && project.media.length > 0) {
                const items = project.media.map(m => ({
                    url: `http://localhost:5000${m.url}`,
                    isExisting: true,
                    originalUrl: m.url // Keep relative path for saving back
                }));
                setMediaItems(items);
            }
        } catch (error) {
            toast.error('Failed to load project data');
            navigate('/dashboard');
        } finally {
            setInitialLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value,
        });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const maxImages = formData.projectType === 'website' ? 1 : 5;

        if (files.length + mediaItems.length > maxImages) {
            toast.error(`You can only upload up to ${maxImages} image${maxImages > 1 ? 's' : ''} for this project type`);
            return;
        }

        const newItems = files.map(file => ({
            url: URL.createObjectURL(file),
            file: file,
            isExisting: false
        }));

        setMediaItems(prev => [...prev, ...newItems]);
    };

    const removeFile = (index) => {
        setMediaItems(prev => {
            const item = prev[index];
            if (!item.isExisting) {
                URL.revokeObjectURL(item.url);
            }
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleTechStackToggle = (tech) => {
        setFormData(prev => {
            const currentStack = prev.techStack || [];
            if (currentStack.includes(tech)) {
                return { ...prev, techStack: currentStack.filter(t => t !== tech) };
            } else {
                return { ...prev, techStack: [...currentStack, tech] };
            }
        });
    };

    const handleContributionToggle = (type) => {
        setFormData((prev) => ({
            ...prev,
            contributionsNeeded: prev.contributionsNeeded.includes(type)
                ? prev.contributionsNeeded.filter((t) => t !== type)
                : [...prev.contributionsNeeded, type],
        }));
    };

    const uploadImages = async (files) => {
        if (files.length === 0) return [];

        const formData = new FormData();
        files.forEach((file) => {
            formData.append('images', file);
        });

        try {
            const response = await api.post('/upload', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data; // Array of file paths
        } catch (error) {
            console.error('Upload error:', error);
            throw new Error('Failed to upload images');
        }
    };

    const handleGenerateDescription = async () => {
        if (!formData.title) {
            toast.error('Please enter a project title first');
            return;
        }

        setIsGenerating(true);
        try {
            const response = await api.post('/projects/generate-description', {
                title: formData.title,
                tags: formData.tags,
                techStack: formData.techStack,
                projectType: formData.projectType
            });

            setFormData(prev => ({
                ...prev,
                description: response.data.description
            }));
            toast.success('Description generated successfully!');
        } catch (error) {
            console.error('Generation invalid:', error);
            toast.error(error.response?.data?.message || 'Failed to generate description');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Separate existing and new items
            const existingMedia = mediaItems
                .filter(item => item.isExisting)
                .map(item => ({
                    type: 'image',
                    url: item.originalUrl,
                    caption: ''
                }));

            const newFiles = mediaItems
                .filter(item => !item.isExisting)
                .map(item => item.file);

            // Upload new images
            let newMedia = [];
            if (newFiles.length > 0) {
                const imageUrls = await uploadImages(newFiles);
                newMedia = imageUrls.map(url => ({
                    type: 'image',
                    url: url,
                    caption: ''
                }));
            }

            // Combine media (existing + new)
            const finalMedia = [...existingMedia, ...newMedia];

            const projectData = {
                ...formData,
                techStack: formData.techStack,
                tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
                media: finalMedia,
            };

            if (isEditMode) {
                await projectService.updateProject(editId, projectData);
                toast.success('Project updated successfully!');
                navigate(`/project/${editId}`);
            } else {
                const project = await projectService.createProject(projectData);
                toast.success('Project uploaded successfully!');
                navigate(`/project/${project._id}`);
            }
        } catch (error) {
            toast.error(error.response?.data?.message || `Failed to ${isEditMode ? 'update' : 'upload'} project`);
        } finally {
            setLoading(false);
        }
    };

    if (initialLoading) {
        return (
            <div className="flex items-center justify-center min-h-[calc(100vh-64px)]">
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <div className="min-h-[calc(100vh-64px)] py-8 bg-bg-secondary/30">
            <div className="container mx-auto px-4 max-w-3xl">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-text-primary mb-2">
                        {isEditMode ? 'Edit Project' : 'Upload New Project'}
                    </h1>
                    <p className="text-text-secondary">
                        {isEditMode ? 'Update your project details' : 'Share your amazing work with the community'}
                    </p>
                </div>

                <div className="bg-bg-card border border-border rounded-xl shadow-sm p-6 md:p-8">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Title & Description */}
                        <div className="space-y-4">
                            <div>
                                <label htmlFor="title" className="block text-sm font-medium text-text-primary mb-1">Project Title *</label>
                                <input
                                    type="text"
                                    id="title"
                                    name="title"
                                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted"
                                    value={formData.title}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g. AI-Powered Task Manager"
                                />
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-1">
                                    <label htmlFor="description" className="block text-sm font-medium text-text-primary">
                                        Description * <span className="text-xs text-text-secondary font-normal">(Min 50 characters)</span>
                                    </label>
                                    <button
                                        type="button"
                                        onClick={handleGenerateDescription}
                                        disabled={isGenerating || !formData.title}
                                        className="text-xs bg-primary/10 text-primary px-3 py-1 rounded-full flex items-center gap-1 hover:bg-primary/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isGenerating ? (
                                            <div className="w-3 h-3 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <FaMagic size={10} />
                                        )}
                                        {isGenerating ? 'Generating...' : 'Generate with AI'}
                                    </button>
                                </div>
                                <textarea
                                    id="description"
                                    name="description"
                                    rows="4"
                                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted resize-none"
                                    value={formData.description}
                                    onChange={handleChange}
                                    required
                                    placeholder="Describe your project, features, and inspiration..."
                                />
                            </div>
                        </div>

                        {/* Screenshots Upload */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-2">
                                {formData.projectType === 'website' ? 'Cover Image (Max 1)' : 'Project Screenshots (Max 5)'}
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 mb-4">
                                {mediaItems.map((item, index) => (
                                    <div key={index} className="relative aspect-square rounded-lg overflow-hidden border border-border group">
                                        <img src={item.url} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeFile(index)}
                                            className="absolute top-1 right-1 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity hover:bg-error"
                                        >
                                            <FaTimes size={12} />
                                        </button>
                                    </div>
                                ))}
                                {mediaItems.length < (formData.projectType === 'website' ? 1 : 5) && (
                                    <label className={`flex flex-col items-center justify-center aspect-square rounded-lg border-2 border-dashed border-border transition-all hover:border-primary hover:bg-bg-secondary/50 cursor-pointer`}>
                                        <FaCloudUploadAlt className="text-2xl text-text-muted mb-1" />
                                        <span className="text-xs text-text-secondary">
                                            Add Image
                                        </span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>
                                )}
                            </div>
                            <p className="text-xs text-text-muted">
                                {formData.projectType === 'website'
                                    ? 'Upload a cover image for your website card.'
                                    : 'Upload screenshots of your project. The first image will be used as the cover.'}
                            </p>
                        </div>

                        {/* Project Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="projectType" className="block text-sm font-medium text-text-primary mb-1">Project Type</label>
                                <select
                                    id="projectType"
                                    name="projectType"
                                    className={`w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary ${isEditMode ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    value={formData.projectType}
                                    onChange={handleChange}
                                    disabled={isEditMode}
                                    title={isEditMode ? "Project type cannot be changed" : ""}
                                >
                                    <option value="website">Website</option>
                                    <option value="mobile">Mobile App</option>
                                    <option value="desktop">Desktop App</option>
                                    <option value="library">Library</option>
                                    <option value="api">API</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                            <div>
                                <label htmlFor="liveUrl" className="block text-sm font-medium text-text-primary mb-1">
                                    Live URL {formData.projectType === 'website' && '*'}
                                </label>
                                <input
                                    type="url"
                                    id="liveUrl"
                                    name="liveUrl"
                                    className={`w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted ${isEditMode ? 'opacity-60 cursor-not-allowed' : ''}`}
                                    value={formData.liveUrl}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                    required={formData.projectType === 'website'}
                                    disabled={isEditMode}
                                    title={isEditMode ? "Live URL cannot be changed" : ""}
                                />
                            </div>
                        </div>

                        {/* Responsive Toggle for Websites */}
                        {formData.projectType === 'website' && (
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isResponsive"
                                    name="isResponsive"
                                    checked={formData.isResponsive}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-primary bg-bg-secondary border-border rounded focus:ring-primary"
                                />
                                <label htmlFor="isResponsive" className="text-sm text-text-primary">
                                    Is this website responsive? <span className="text-xs text-text-muted">(If checked, preview will use mobile aspect ratio on small screens)</span>
                                </label>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="githubRepo" className="block text-sm font-medium text-text-primary mb-1">GitHub Repository</label>
                                <input
                                    type="url"
                                    id="githubRepo"
                                    name="githubRepo"
                                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted"
                                    value={formData.githubRepo}
                                    onChange={handleChange}
                                    placeholder="https://github.com/username/repo"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-text-primary mb-1">Tech Stack *</label>
                                <div className="relative" ref={techStackRef}>
                                    <div
                                        onClick={() => setIsTechStackOpen(!isTechStackOpen)}
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg cursor-pointer flex justify-between items-center min-h-[42px]"
                                    >
                                        <div className="flex flex-wrap gap-2">
                                            {formData.techStack.length > 0 ? (
                                                formData.techStack.map(tech => (
                                                    <span key={tech} className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full border border-primary/20">
                                                        {tech}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-text-muted">Select technologies...</span>
                                            )}
                                        </div>
                                        {isTechStackOpen ? <FaChevronUp className="text-text-secondary text-xs" /> : <FaChevronDown className="text-text-secondary text-xs" />}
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
                                                                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${formData.techStack.includes(tech)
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
                            </div>
                        </div>

                        <div>
                            <label htmlFor="tags" className="block text-sm font-medium text-text-primary mb-1">Tags</label>
                            <input
                                type="text"
                                id="tags"
                                name="tags"
                                className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all text-text-primary placeholder:text-text-muted"
                                value={formData.tags}
                                onChange={handleChange}
                                placeholder="web, fullstack, social (comma separated)"
                            />
                        </div>

                        {/* Contributions */}
                        <div>
                            <label className="block text-sm font-medium text-text-primary mb-2">Contributions Needed</label>
                            <div className="flex flex-wrap gap-2">
                                {['code', 'design', 'testing', 'documentation', 'ideas'].map((type) => (
                                    <label key={type} className={`cursor-pointer px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${formData.contributionsNeeded.includes(type)
                                        ? 'bg-primary/10 border-primary text-primary'
                                        : 'bg-bg-secondary border-border text-text-secondary hover:border-primary/50'
                                        }`}>
                                        <input
                                            type="checkbox"
                                            className="hidden"
                                            checked={formData.contributionsNeeded.includes(type)}
                                            onChange={() => handleContributionToggle(type)}
                                        />
                                        {type.charAt(0).toUpperCase() + type.slice(1)}
                                    </label>
                                ))}
                            </div>
                        </div>

                        {/* Public Toggle */}
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="isPublic"
                                name="isPublic"
                                checked={formData.isPublic}
                                onChange={handleChange}
                                className="w-4 h-4 text-primary bg-bg-secondary border-border rounded focus:ring-primary"
                            />
                            <label htmlFor="isPublic" className="text-sm text-text-primary">Make this project public</label>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors shadow-sm hover:shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            disabled={loading ||
                                formData.description.length < 50 ||
                                formData.techStack.length === 0 ||
                                (formData.projectType === 'website' && !formData.liveUrl)
                            }
                        >
                            {loading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    {isEditMode ? 'Updating...' : 'Uploading...'}
                                </>
                            ) : (
                                <>
                                    <FaCloudUploadAlt /> {isEditMode ? 'Update Project' : 'Upload Project'}
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CreateProject;
