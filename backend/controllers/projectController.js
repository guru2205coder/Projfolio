import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { GoogleGenerativeAI } from '@google/generative-ai';

// @desc    Generate project description using AI
// @route   POST /api/projects/generate-description
// @access  Private
export const generateDescription = async (req, res) => {
    try {
        const { title, tags, techStack, projectType } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: 'AI service not configured (Missing API Key)' });
        }

        // Initialize Gemini inside the function to ensure env vars are loaded
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

        const modelsToTry = ["gemini-2.0-flash", "gemini-2.0-flash-lite", "gemini-flash-latest"];
        let generatedText = null;
        let lastError = null;

        const prompt = `Write a professional and engaging project description for a software project with the following details:
        Title: ${title}
        Type: ${projectType || 'Software'}
        Technologies: ${techStack ? techStack.join(', ') : 'Not specified'}
        Tags: ${tags || 'Not specified'}
        
        The description should be around 100-150 words. Highlight potential features and benefits based on the title and tech stack. make it sound exciting but professional.`;

        for (const modelName of modelsToTry) {
            try {
                console.log(`Attempting description generation with model: ${modelName}`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(prompt);
                const response = await result.response;
                generatedText = response.text();

                if (generatedText) break; // Success
            } catch (error) {
                console.warn(`Model ${modelName} failed:`, error.message);
                lastError = error;
                // Continue to next model
            }
        }

        if (!generatedText) {
            throw new Error(`All models failed. Last error: ${lastError?.message}`);
        }

        res.json({ description: generatedText });
    } catch (error) {
        console.error('AI Generation Error:', error);
        res.status(500).json({ message: 'Failed to generate description', error: error.message });
    }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Private
export const createProject = async (req, res) => {
    try {
        const {
            title,
            description,
            techStack,
            projectType,
            liveUrl,
            githubRepo,
            contributionsNeeded,
            tags,
            isPublic,
            media,
            isResponsive,
        } = req.body;

        const project = await Project.create({
            title,
            description,
            owner: req.user._id,
            techStack,
            projectType,
            liveUrl,
            githubRepo,
            contributionsNeeded,
            tags,
            isPublic,
            media,
            isResponsive,
        });

        const populatedProject = await Project.findById(project._id).populate(
            'owner',
            'username profilePicture'
        );

        res.status(201).json(populatedProject);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get project by ID
// @route   GET /api/projects/:id
// @access  Public
export const getProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate('owner', 'username profilePicture bio')
            .populate('likes', 'username profilePicture');

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        res.json(project);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    View project (increment view count)
// @route   PUT /api/projects/:id/view
// @access  Public
export const viewProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Increment views
        project.views += 1;
        await project.save();

        // Emit real-time update
        if (req.io) {
            req.io.emit('project_viewed', {
                projectId: project._id,
                views: project.views
            });
        }

        res.json({ views: project.views });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
export const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user owns the project
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this project' });
        }

        const {
            title,
            description,
            techStack,
            projectType,
            liveUrl,
            githubRepo,
            contributionsNeeded,
            tags,
            isPublic,
            media,
            isResponsive,
        } = req.body;

        // Update fields
        if (title) project.title = title;
        if (description) project.description = description;
        if (techStack) project.techStack = techStack;
        if (projectType) project.projectType = projectType;
        if (liveUrl !== undefined) project.liveUrl = liveUrl;
        if (githubRepo !== undefined) project.githubRepo = githubRepo;
        if (contributionsNeeded) project.contributionsNeeded = contributionsNeeded;
        if (tags) project.tags = tags;
        if (isPublic !== undefined) project.isPublic = isPublic;
        if (media) project.media = media;
        if (isResponsive !== undefined) project.isResponsive = isResponsive;

        const updatedProject = await project.save();

        res.json(updatedProject);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        // Check if user owns the project
        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this project' });
        }

        await project.deleteOne();

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get projects by user
// @route   GET /api/projects/user/:userId
// @access  Public
export const getUserProjects = async (req, res) => {
    try {
        const query = { owner: req.params.userId };

        // If not the owner, only show public projects
        if (!req.user || req.user._id.toString() !== req.params.userId) {
            query.isPublic = true;
        }

        const projects = await Project.find(query)
            .populate('owner', 'username profilePicture')
            .populate('likes', 'username profilePicture')
            .sort({ createdAt: -1 });

        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get feed (projects from followed users + public projects)
// @route   GET /api/projects/feed
// @access  Private
export const getFeed = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const currentUser = await User.findById(req.user._id);

        // Get projects from followed users + own projects + public projects
        const projects = await Project.find({
            $or: [
                { owner: { $in: currentUser.following } },
                { owner: req.user._id },
                { isPublic: true },
            ],
        })
            .populate('owner', 'username profilePicture')
            .populate('likes', 'username profilePicture')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Project.countDocuments({
            $or: [
                { owner: { $in: currentUser.following } },
                { owner: req.user._id },
                { isPublic: true },
            ],
        });

        res.json({
            projects,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Search projects
// @route   GET /api/projects/search
// @access  Public
export const searchProjects = async (req, res) => {
    try {
        const { q, tech, tags, type } = req.query;
        const query = { isPublic: true };

        // Text search
        if (q) {
            query.$text = { $search: q };
        }

        // Filter by tech stack
        if (tech) {
            const techList = tech.split(',')
                .map(t => t.trim())
                .filter(Boolean)
                .map(t => new RegExp(t, 'i')); // Case-insensitive, partial match

            if (techList.length > 0) {
                query.techStack = { $in: techList };
            }
        }

        // Filter by tags
        if (tags) {
            query.tags = { $in: tags.split(',') };
        }

        // Filter by project type
        if (type) {
            query.projectType = type;
        }

        const projects = await Project.find(query)
            .populate('owner', 'username profilePicture')
            .populate('likes', 'username profilePicture')
            .sort({ views: -1, createdAt: -1 })
            .limit(50);

        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Like/unlike project
// @route   POST /api/projects/:id/like
// @access  Private
export const likeProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const isLiked = project.likes.includes(req.user._id);

        if (isLiked) {
            // Unlike
            project.likes = project.likes.filter((id) => id.toString() !== req.user._id.toString());
        } else {
            // Like
            project.likes.push(req.user._id);

            // Create notification
            const owner = await User.findById(project.owner);
            if (owner.settings.notifications.likes && project.owner.toString() !== req.user._id.toString()) {
                const newNotification = await Notification.create({
                    recipient: project.owner,
                    sender: req.user._id,
                    type: 'like',
                    project: project._id,
                    message: `${req.user.username} liked your project "${project.title}"`,
                });

                // Socket.io: Notify recipient
                const receiverSocketId = req.userSocketMap[project.owner.toString()];
                if (receiverSocketId) {
                    const populatedNotification = await Notification.findById(newNotification._id)
                        .populate('sender', 'username profilePicture')
                        .populate('project', 'title');
                    req.io.to(receiverSocketId).emit('newNotification', populatedNotification);
                }
            }
        }

        await project.save();

        res.json({ liked: !isLiked, likesCount: project.likes.length });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Share project (increment share count)
// @route   POST /api/projects/:id/share
// @access  Private
export const shareProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        project.shares += 1;
        await project.save();

        // Create notification
        const owner = await User.findById(project.owner);
        if (project.owner.toString() !== req.user._id.toString()) {
            const newNotification = await Notification.create({
                recipient: project.owner,
                sender: req.user._id,
                type: 'share',
                project: project._id,
                message: `${req.user.username} shared your project "${project.title}"`,
            });

            // Socket.io: Notify recipient
            const receiverSocketId = req.userSocketMap[project.owner.toString()];
            if (receiverSocketId) {
                const populatedNotification = await Notification.findById(newNotification._id)
                    .populate('sender', 'username profilePicture')
                    .populate('project', 'title');
                req.io.to(receiverSocketId).emit('newNotification', populatedNotification);
            }
        }

        res.json({ shares: project.shares });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
