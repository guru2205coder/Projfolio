import Comment from '../models/Comment.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// @desc    Add comment to project
// @route   POST /api/projects/:projectId/comments
// @access  Private
export const addComment = async (req, res) => {
    try {
        const { content, parentComment } = req.body;

        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const comment = await Comment.create({
            project: req.params.projectId,
            user: req.user._id,
            content,
            parentComment: parentComment || null,
        });

        const populatedComment = await Comment.findById(comment._id).populate(
            'user',
            'username profilePicture'
        );

        // Create notification
        const owner = await User.findById(project.owner);
        if (owner && owner.settings?.notifications?.comments && project.owner.toString() !== req.user._id.toString()) {
            const newNotification = await Notification.create({
                recipient: project.owner,
                sender: req.user._id,
                type: 'comment',
                project: project._id,
                message: `${req.user.username} commented on your project "${project.title}"`,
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

        res.status(201).json(populatedComment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get comments for a project
// @route   GET /api/projects/:projectId/comments
// @access  Public
export const getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ project: req.params.projectId })
            .populate('user', 'username profilePicture')
            .populate({
                path: 'parentComment',
                populate: { path: 'user', select: 'username profilePicture' },
            })
            .sort({ createdAt: -1 });

        res.json(comments);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update comment
// @route   PUT /api/comments/:id
// @access  Private
export const updateComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user owns the comment
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this comment' });
        }

        comment.content = req.body.content || comment.content;

        const updatedComment = await comment.save();

        res.json(updatedComment);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Delete comment
// @route   DELETE /api/comments/:id
// @access  Private
export const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // Check if user owns the comment
        if (comment.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this comment' });
        }

        await comment.deleteOne();

        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
