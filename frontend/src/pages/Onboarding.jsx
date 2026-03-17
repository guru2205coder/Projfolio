import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userService } from '../services/userService';
import { toast } from 'react-toastify';
import { FaCamera, FaUserPlus, FaCheck } from 'react-icons/fa';

const Onboarding = () => {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [suggestedUsers, setSuggestedUsers] = useState([]);

    // Form State
    const [formData, setFormData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        username: user?.username || '',
        bio: '',
        location: '',
        website: '',
        githubUsername: '',
    });
    const [profilePreview, setProfilePreview] = useState(user?.profilePicture || 'https://via.placeholder.com/150');
    const [profileImage, setProfileImage] = useState(null);

    useEffect(() => {
        // Fetch suggested users
        const fetchSuggested = async () => {
            try {
                const users = await userService.getSuggestedUsers();
                setSuggestedUsers(users.map(u => ({ ...u, isFollowed: false })));
            } catch (error) {
                console.error("Failed to fetch suggested users", error);
            }
        };

        if (user) {
            setProfilePreview(user.profilePicture);
            fetchSuggested();
        }
    }, [user]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProfileImage(file);
            setProfilePreview(URL.createObjectURL(file));
        }
    };

    const handleFollow = async (userId) => {
        try {
            await userService.followUser(userId);
            setSuggestedUsers(prev => prev.map(u =>
                u._id === userId ? { ...u, isFollowed: true } : u
            ));
            toast.success('Followed user');
        } catch (error) {
            toast.error('Failed to follow user');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Upload Profile Picture if changed
            let currentProfilePic = user.profilePicture;
            if (profileImage) {
                // In a real app, we'd upload to Cloudinary/S3 here. 
                // For now, our backend accepts the file directly via updateProfilePicture logic if implemented,
                // OR we skip file upload if backend isn't ready for multipart on this route.
                // Re-using the existing updateProfilePicture logic if available or separate call.
                // userService.updateProfilePicture handles multipart.
                try {
                    const res = await userService.updateProfilePicture(user._id, profileImage);
                    currentProfilePic = res.profilePicture; // Assuming backend returns updated user/pic
                } catch (err) {
                    console.error("Image upload failed", err);
                    toast.warning("Could not upload image, using default");
                }
            }

            // 2. Update Profile Data and set isOnboarded = true
            const updateData = {
                ...formData,
                profilePicture: currentProfilePic,
                isOnboarded: true
            };

            const updatedUser = await userService.updateProfile(user._id, updateData);
            updateUser(updatedUser);

            toast.success('Welcome to Projfolio!');
            navigate('/dashboard'); // or home
        } catch (error) {
            console.error(error);
            toast.error('Something went wrong during setup');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-bg-primary py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto">
                <div className="text-center mb-10">
                    <h1 className="text-4xl font-bold text-primary mb-4">Welcome to Projfolio!</h1>
                    <p className="text-xl text-text-secondary">Let's set up your profile so people can get to know you.</p>
                </div>

                <div className="bg-bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                    <div className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">

                            {/* Profile Picture */}
                            <div className="flex flex-col items-center">
                                <span className="text-text-secondary mb-4 font-medium">Profile Picture</span>
                                <div className="relative group cursor-pointer">
                                    <img
                                        src={profilePreview}
                                        alt="Profile Preview"
                                        className="w-32 h-32 rounded-full object-cover border-4 border-bg-secondary group-hover:border-primary transition-colors"
                                    />
                                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                        <FaCamera className="text-white text-2xl" />
                                    </div>
                                    <input
                                        type="file"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                    />
                                </div>
                                <p className="text-xs text-text-muted mt-2">Click to change</p>
                            </div>

                            {/* Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">First Name</label>
                                    <input
                                        type="text"
                                        name="firstName"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Last Name</label>
                                    <input
                                        type="text"
                                        name="lastName"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Username</label>
                                    <input
                                        type="text"
                                        name="username"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.username}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Bio</label>
                                    <textarea
                                        name="bio"
                                        rows="3"
                                        placeholder="Tell us a little about yourself..."
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all resize-none"
                                        value={formData.bio}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Location</label>
                                    <input
                                        type="text"
                                        name="location"
                                        placeholder="e.g. San Francisco, CA"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.location}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-text-secondary mb-1">GitHub Username</label>
                                    <input
                                        type="text"
                                        name="githubUsername"
                                        placeholder="e.g. octocat"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.githubUsername}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-text-secondary mb-1">Website / Portfolio Link</label>
                                    <input
                                        type="url"
                                        name="website"
                                        placeholder="https://your-portfolio.com"
                                        className="w-full px-4 py-2 bg-bg-secondary border border-border rounded-lg text-text-primary focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                        value={formData.website}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            {/* Suggested Users */}
                            {suggestedUsers.length > 0 && (
                                <div className="border-t border-border pt-8">
                                    <h3 className="text-lg font-semibold text-text-primary mb-4">People to Follow</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {suggestedUsers.map(u => (
                                            <div key={u._id} className="flex items-center justify-between p-3 bg-bg-secondary rounded-lg">
                                                <div className="flex items-center gap-3">
                                                    <img
                                                        src={u.profilePicture || 'https://via.placeholder.com/40'}
                                                        alt={u.username}
                                                        className="w-10 h-10 rounded-full object-cover"
                                                    />
                                                    <div>
                                                        <p className="font-medium text-text-primary text-sm">{u.firstName} {u.lastName}</p>
                                                        <p className="text-xs text-text-muted">@{u.username}</p>
                                                        <p className="text-xs text-text-secondary truncate w-32">{u.bio || 'Developer'}</p>
                                                    </div>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => !u.isFollowed && handleFollow(u._id)}
                                                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${u.isFollowed
                                                        ? 'bg-transparent text-green-500 border border-green-500 cursor-default'
                                                        : 'bg-primary text-white hover:bg-primary-dark'
                                                        }`}
                                                >
                                                    {u.isFollowed ? <span className="flex items-center gap-1"><FaCheck /> Followed</span> : <span className="flex items-center gap-1"><FaUserPlus /> Follow</span>}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Submit Button */}
                            <div className="pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-3 px-4 bg-primary text-white font-bold rounded-lg shadow-md hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? 'Setting up...' : 'Complete Setup'}
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
