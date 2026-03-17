import User from '../models/User.js';

// @desc    Upload/Update profile picture
// @route   POST /api/users/:id/profile-picture
// @access  Private
export const updateProfilePicture = async (req, res) => {
    try {
        // Check if user is updating their own profile picture
        if (req.user._id.toString() !== req.params.id) {
            return res.status(403).json({ message: 'Not authorized to update this profile picture' });
        }

        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const user = await User.findById(req.params.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Update profile picture URL
        user.profilePicture = `/uploads/profile-pictures/${req.file.filename}`;
        await user.save();

        // Return updated user without password
        const updatedUser = await User.findById(user._id).select('-password');

        res.json({
            message: 'Profile picture updated successfully',
            user: updatedUser,
            profilePicture: user.profilePicture
        });
    } catch (error) {
        console.error('Profile picture upload error:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};
