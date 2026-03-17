import api from './api';

export const userService = {
    getProfile: async (userId) => {
        const response = await api.get(`/users/${userId}`);
        return response.data;
    },

    updateProfile: async (userId, userData) => {
        const response = await api.put(`/users/${userId}`, userData);
        return response.data;
    },

    followUser: async (userId) => {
        const response = await api.post(`/users/${userId}/follow`);
        return response.data;
    },

    unfollowUser: async (userId) => {
        const response = await api.post(`/users/${userId}/unfollow`);
        return response.data;
    },

    getFollowers: async (userId) => {
        const response = await api.get(`/users/${userId}/followers`);
        return response.data;
    },

    getFollowing: async (userId) => {
        const response = await api.get(`/users/${userId}/following`);
        return response.data;
    },

    updateSettings: async (userId, settings) => {
        const response = await api.put(`/users/${userId}/settings`, { settings });
        return response.data;
    },

    searchUsers: async (query) => {
        const response = await api.get(`/users/search?q=${encodeURIComponent(query)}`);
        return response.data;
    },

    updateProfilePicture: async (userId, imageFile) => {
        const formData = new FormData();
        formData.append('profilePicture', imageFile);

        const response = await api.post(`/users/${userId}/profile-picture`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },
    getSuggestedUsers: async () => {
        const response = await api.get('/users/suggested');
        return response.data;
    },
};
