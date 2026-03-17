import Contribution from '../models/Contribution.js';
import Project from '../models/Project.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

// @desc    Request contribution to project
// @route   POST /api/projects/:projectId/contributions
// @access  Private
export const requestContribution = async (req, res) => {
    try {
        const { type, description, githubPR } = req.body;

        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({ message: 'Project not found' });
        }

        const contribution = await Contribution.create({
            project: req.params.projectId,
            contributor: req.user._id,
            type,
            description,
            githubPR: githubPR || '',
        });

        const populatedContribution = await Contribution.findById(contribution._id)
            .populate('contributor', 'username profilePicture')
            .populate('project', 'title');

        // Create notification
        const owner = await User.findById(project.owner);
        if (owner.settings.notifications.contributions) {
            await Notification.create({
                recipient: project.owner,
                sender: req.user._id,
                type: 'contribution',
                project: project._id,
                message: `${req.user.username} wants to contribute to your project "${project.title}"`,
            });
        }

        res.status(201).json(populatedContribution);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get contributions for a project
// @route   GET /api/projects/:projectId/contributions
// @access  Public
export const getContributions = async (req, res) => {
    try {
        const contributions = await Contribution.find({ project: req.params.projectId })
            .populate('contributor', 'username profilePicture')
            .sort({ createdAt: -1 });

        res.json(contributions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update contribution status
// @route   PUT /api/contributions/:id/status
// @access  Private
export const updateContributionStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const contribution = await Contribution.findById(req.params.id).populate('project');

        if (!contribution) {
            return res.status(404).json({ message: 'Contribution not found' });
        }

        // Check if user owns the project
        if (contribution.project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this contribution' });
        }

        contribution.status = status;
        await contribution.save();

        // Create notification for contributor
        await Notification.create({
            recipient: contribution.contributor,
            sender: req.user._id,
            type: 'contribution',
            project: contribution.project._id,
            message: `Your contribution to "${contribution.project.title}" was ${status}`,
        });

        res.json(contribution);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
