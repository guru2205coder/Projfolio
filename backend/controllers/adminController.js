import User from '../models/User.js';
import Project from '../models/Project.js';
import Comment from '../models/Comment.js';
import PageContent from '../models/PageContent.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';

        const query = {};
        if (search) {
            query.$or = [
                { firstName: { $regex: search, $options: 'i' } },
                { lastName: { $regex: search, $options: 'i' } },
                { username: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .sort({ role: 1, createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await User.countDocuments(query);

        res.json({
            users,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            total,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update user role
// @route   PUT /api/admin/users/:id/role
// @access  Private/Admin
export const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Validate role
        if (!['user', 'admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid role' });
        }

        // Prevent self-demotion
        if (user._id.toString() === req.user._id.toString() && role !== 'admin') {
            return res.status(400).json({ message: 'Cannot remove your own admin status' });
        }

        user.role = role;
        await user.save();

        res.json({ message: 'User role updated successfully', user });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Optional: Prevent deleting self
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({ message: 'Cannot delete yourself' });
        }

        // Cascading Delete Logic
        // 1. Delete user's projects
        await Project.deleteMany({ owner: user._id });

        // 2. Delete user's comments
        await Comment.deleteMany({ user: user._id });

        // 3. Remove user from 'likes' array in all projects
        await Project.updateMany({}, { $pull: { likes: user._id } });

        // 4. Remove user from 'followers' and 'following' of other users
        await User.updateMany({}, { $pull: { followers: user._id, following: user._id } });

        // 5. Delete the user
        await user.deleteOne();

        res.json({ message: 'User and all associated data deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all projects
// @route   GET /api/admin/projects
// @access  Private/Admin
export const getProjects = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';

        const query = {};
        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        const projects = await Project.find(query)
            .populate('owner', 'username email firstName lastName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        const total = await Project.countDocuments(query);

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

// @desc    Delete project
// @route   DELETE /api/admin/projects/:id
// @access  Private/Admin
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await project.deleteOne();

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update About page content
// @route   PUT /api/admin/about
// @access  Private/Admin
export const updateAboutContent = async (req, res) => {
    try {
        const { title, description, purpose, developers, contactInfo } = req.body;

        let pageContent = await PageContent.findOne({ page: 'about' });

        const contentData = {
            purpose,
            developers: developers || [],
            contactInfo
        };

        if (pageContent) {
            pageContent.title = title || pageContent.title;
            pageContent.description = description || pageContent.description;
            pageContent.content = { ...pageContent.content, ...contentData };
            pageContent.lastUpdatedBy = req.user._id;
            await pageContent.save();
        } else {
            pageContent = await PageContent.create({
                page: 'about',
                title: title || 'About Projfolio',
                description: description || 'Project Showcase Platform',
                content: contentData,
                lastUpdatedBy: req.user._id
            });
        }

        res.json(pageContent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get About page content (Public)
// @route   GET /api/admin/about
// @access  Public
export const getAboutContent = async (req, res) => {
    try {
        const pageContent = await PageContent.findOne({ page: 'about' });

        // Return default structure if not found
        if (!pageContent) {
            return res.json({
                title: 'About Projfolio',
                description: 'A platform designed for developers to showcase their projects.',
                content: {
                    purpose: 'To help developers showcase their work.',
                    developers: [
                        {
                            name: 'Developer Name',
                            role: 'Full Stack Developer',
                            bio: 'Passionate about code.',
                            social: { github: '', linkedin: '', email: '' },
                            image: ''
                        }
                    ]
                }
            });
        }

        // Migration Check on the fly: if stored content has 'developer' (obj) but not 'developers' (array)
        if (pageContent.content && pageContent.content.developer && !pageContent.content.developers) {
            pageContent.content.developers = [pageContent.content.developer];
        }

        res.json(pageContent);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getDashboardStats = async (req, res) => {
    try {
        const userCount = await User.countDocuments({});
        const projectCount = await Project.countDocuments({});
        const commentCount = await Comment.countDocuments({});

        res.json({
            users: userCount,
            projects: projectCount,
            comments: commentCount
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
