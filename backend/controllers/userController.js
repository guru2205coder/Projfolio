import User from '../models/User.js';
import Notification from '../models/Notification.js';

// @desc    Get user profile by ID
// @route   GET /api/users/:id
// @access  Public
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .populate('followers', 'firstName lastName username profilePicture')
            .populate('following', 'firstName lastName username profilePicture')
            .select('-password');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
export const updateProfile = async (req, res) => {
    try {
        // Check if user is updating their own profile
        if (req.user._id.toString() !== req.params.id) {
            return res.status(403).json({ message: 'Not authorized to update this profile' });
        }

        const { firstName, lastName, username, bio, location, website, githubUsername, profilePicture, isOnboarded } = req.body;

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update fields
        if (firstName) user.firstName = firstName;
        if (lastName) user.lastName = lastName;
        if (username) user.username = username;
        if (bio !== undefined) user.bio = bio;
        if (location !== undefined) user.location = location;
        if (website !== undefined) user.website = website;
        if (githubUsername !== undefined) user.githubUsername = githubUsername;
        if (profilePicture) user.profilePicture = profilePicture;
        if (isOnboarded !== undefined) user.isOnboarded = isOnboarded;

        const updatedUser = await user.save();

        res.json(updatedUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Follow a user
// @route   POST /api/users/:id/follow
// @access  Private
export const followUser = async (req, res) => {
    try {
        const userToFollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToFollow) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Can't follow yourself
        if (req.params.id === req.user._id.toString()) {
            return res.status(400).json({ message: 'You cannot follow yourself' });
        }

        // Check if already following
        if (currentUser.following.includes(req.params.id)) {
            return res.status(400).json({ message: 'Already following this user' });
        }

        // Add to following/followers
        currentUser.following.push(req.params.id);
        userToFollow.followers.push(req.user._id);

        await currentUser.save();
        await userToFollow.save();

        // Create notification
        if (userToFollow.settings.notifications.follows) {
            const newNotification = await Notification.create({
                recipient: userToFollow._id,
                sender: currentUser._id,
                type: 'follow',
                message: `${currentUser.username} started following you`,
            });

            // Socket.io: Notify recipient
            const receiverSocketId = req.userSocketMap[userToFollow._id.toString()];
            if (receiverSocketId) {
                const populatedNotification = await Notification.findById(newNotification._id)
                    .populate('sender', 'username profilePicture');
                req.io.to(receiverSocketId).emit('newNotification', populatedNotification);
            }
        }

        res.json({ message: 'User followed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Unfollow a user
// @route   POST /api/users/:id/unfollow
// @access  Private
export const unfollowUser = async (req, res) => {
    try {
        const userToUnfollow = await User.findById(req.params.id);
        const currentUser = await User.findById(req.user._id);

        if (!userToUnfollow) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if following
        if (!currentUser.following.includes(req.params.id)) {
            return res.status(400).json({ message: 'Not following this user' });
        }

        // Remove from following/followers
        currentUser.following = currentUser.following.filter(
            (id) => id.toString() !== req.params.id
        );
        userToUnfollow.followers = userToUnfollow.followers.filter(
            (id) => id.toString() !== req.user._id.toString()
        );

        await currentUser.save();
        await userToUnfollow.save();

        res.json({ message: 'User unfollowed successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get user's followers
// @route   GET /api/users/:id/followers
// @access  Public
export const getFollowers = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate(
            'followers',
            'firstName lastName username profilePicture bio'
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.followers);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get users being followed
// @route   GET /api/users/:id/following
// @access  Public
export const getFollowing = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).populate(
            'following',
            'firstName lastName username profilePicture bio'
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(user.following);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Update user settings
// @route   PUT /api/users/:id/settings
// @access  Private
export const updateSettings = async (req, res) => {
    try {
        // Check if user is updating their own settings
        if (req.user._id.toString() !== req.params.id) {
            return res.status(403).json({ message: 'Not authorized to update these settings' });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update settings
        if (req.body.settings) {
            user.settings = { ...user.settings, ...req.body.settings };
        }

        const updatedUser = await user.save();

        res.json(updatedUser.settings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Search users
// @route   GET /api/users/search
// @access  Public
export const searchUsers = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q) {
            return res.json([]);
        }

        const users = await User.find({
            $and: [
                { role: { $ne: 'admin' } },
                {
                    $or: [
                        { username: { $regex: q, $options: 'i' } },
                        { firstName: { $regex: q, $options: 'i' } },
                        { lastName: { $regex: q, $options: 'i' } },
                        { bio: { $regex: q, $options: 'i' } }
                    ]
                }
            ]
        })
            .select('firstName lastName username profilePicture bio followers')
            .limit(20);

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get suggested users to follow
// @route   GET /api/users/suggested
// @access  Private
export const getSuggestedUsers = async (req, res) => {
    try {
        // Simple implementation: Get random 5 users that are not the current user and not already followed
        const currentUser = await User.findById(req.user.id);

        const users = await User.aggregate([
            { $match: { _id: { $ne: currentUser._id }, _id: { $nin: currentUser.following }, role: { $ne: 'admin' } } },
            { $sample: { size: 5 } },
            { $project: { firstName: 1, lastName: 1, username: 1, profilePicture: 1, bio: 1 } }
        ]);

        res.json(users);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
