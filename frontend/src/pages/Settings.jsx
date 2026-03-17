import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { authService } from '../services/authService';
import { toast } from 'react-toastify';

const Settings = () => {
    const { user, updateUser } = useAuth();
    const [formData, setFormData] = useState({
        username: user?.username || '',
        bio: user?.bio || '',
        location: user?.location || '',
        website: user?.website || '',
        githubUsername: user?.githubUsername || '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await userService.updateProfile(user._id, formData);
            updateUser(response);
            toast.success('Profile updated successfully!');
        } catch (error) {
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8 max-w-2xl">
            <h1 className="text-3xl font-bold mb-8 text-text-primary">Settings</h1>
            <div className="bg-bg-card border border-border rounded-lg p-8 shadow-sm">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-text-secondary mb-1">Username</label>
                        <input
                            type="text"
                            id="username"
                            name="username"
                            className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                            value={formData.username}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="bio" className="block text-sm font-medium text-text-secondary mb-1">Bio</label>
                        <textarea
                            id="bio"
                            name="bio"
                            rows="4"
                            className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary resize-none"
                            value={formData.bio}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="location" className="block text-sm font-medium text-text-secondary mb-1">Location</label>
                        <input
                            type="text"
                            id="location"
                            name="location"
                            className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                            value={formData.location}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="website" className="block text-sm font-medium text-text-secondary mb-1">Website</label>
                        <input
                            type="url"
                            id="website"
                            name="website"
                            className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                            value={formData.website}
                            onChange={handleChange}
                        />
                    </div>
                    <div>
                        <label htmlFor="githubUsername" className="block text-sm font-medium text-text-secondary mb-1">GitHub Username</label>
                        <input
                            type="text"
                            id="githubUsername"
                            name="githubUsername"
                            className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                            value={formData.githubUsername}
                            onChange={handleChange}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        disabled={loading}
                    >
                        {loading ? 'Saving...' : 'Save Changes'}
                    </button>
                </form>
            </div>

            {/* Change Password Section */}
            <div className="mt-8 bg-bg-card border border-border rounded-lg p-8 shadow-sm">
                <h2 className="text-xl font-bold mb-6 text-text-primary">Change Password</h2>
                <ChangePasswordForm user={user} />
            </div>
        </div>
    );
};

const ChangePasswordForm = ({ user }) => {
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error("New passwords don't match");
        }

        if (passwordData.newPassword.length < 8) {
            return toast.error("Password must be at least 8 characters");
        }

        setLoading(true);

        try {
            await authService.updatePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });

            toast.success('Password updated successfully');
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to update password';
            toast.error(message);
        } finally {
            setLoading(false);
        }
    };

    // Check if user is logged in via Google (assuming googleId property exists on google users)
    // Note: The backend also checks this, but we hide the current password field for UX
    const isGoogleUser = user?.googleId;

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {!isGoogleUser && (
                <div>
                    <label htmlFor="currentPassword" class="block text-sm font-medium text-text-secondary mb-1">Current Password</label>
                    <input
                        type="password"
                        id="currentPassword"
                        name="currentPassword"
                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                        value={passwordData.currentPassword}
                        onChange={handleChange}
                        required={!isGoogleUser}
                    />
                </div>
            )}

            <div>
                <label htmlFor="newPassword" class="block text-sm font-medium text-text-secondary mb-1">New Password</label>
                <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    value={passwordData.newPassword}
                    onChange={handleChange}
                    required
                    placeholder="Min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char"
                />
            </div>

            <div>
                <label htmlFor="confirmPassword" class="block text-sm font-medium text-text-secondary mb-1">Confirm New Password</label>
                <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary text-text-primary"
                    value={passwordData.confirmPassword}
                    onChange={handleChange}
                    required
                />
            </div>

            <button
                type="submit"
                className="w-full py-2 px-4 bg-primary text-white font-semibold rounded-md hover:bg-primary-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={loading}
            >
                {loading ? 'Update Password' : 'Update Password'}
            </button>
        </form>
    );
};

export default Settings;
