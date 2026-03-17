import api from './api';

export const socialService = {
    // Comments
    addComment: async (projectId, commentData) => {
        const response = await api.post(`/comments/${projectId}/comments`, commentData);
        return response.data;
    },

    getComments: async (projectId) => {
        const response = await api.get(`/comments/${projectId}/comments`);
        return response.data;
    },

    updateComment: async (commentId, content) => {
        const response = await api.put(`/comments/comments/${commentId}`, { content });
        return response.data;
    },

    deleteComment: async (commentId) => {
        const response = await api.delete(`/comments/comments/${commentId}`);
        return response.data;
    },

    // Contributions
    requestContribution: async (projectId, contributionData) => {
        const response = await api.post(`/contributions/${projectId}/contributions`, contributionData);
        return response.data;
    },

    getContributions: async (projectId) => {
        const response = await api.get(`/contributions/${projectId}/contributions`);
        return response.data;
    },

    updateContributionStatus: async (contributionId, status) => {
        const response = await api.put(`/contributions/contributions/${contributionId}/status`, { status });
        return response.data;
    },

    // Notifications
    getNotifications: async () => {
        const response = await api.get('/notifications');
        return response.data;
    },

    getUnreadCount: async () => {
        const response = await api.get('/notifications/unread/count');
        return response.data;
    },

    markAsRead: async (notificationId) => {
        const response = await api.put(`/notifications/${notificationId}/read`);
        return response.data;
    },

    deleteNotification: async (notificationId) => {
        const response = await api.delete(`/notifications/${notificationId}`);
        return response.data;
    },
};
