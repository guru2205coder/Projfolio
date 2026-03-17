import api from './api';

export const projectService = {
    createProject: async (projectData) => {
        const response = await api.post('/projects', projectData);
        return response.data;
    },

    getProject: async (id) => {
        const response = await api.get(`/projects/${id}`);
        return response.data;
    },

    updateProject: async (id, projectData) => {
        const response = await api.put(`/projects/${id}`, projectData);
        return response.data;
    },

    deleteProject: async (id) => {
        const response = await api.delete(`/projects/${id}`);
        return response.data;
    },

    getUserProjects: async (userId) => {
        const response = await api.get(`/projects/user/${userId}`);
        return response.data;
    },

    getFeed: async (page = 1, limit = 10) => {
        const response = await api.get(`/projects/feed?page=${page}&limit=${limit}`);
        return response.data;
    },

    searchProjects: async (params) => {
        const queryString = new URLSearchParams(params).toString();
        const response = await api.get(`/projects/search?${queryString}`);
        return response.data;
    },

    likeProject: async (id) => {
        const response = await api.put(`/projects/${id}/like`);
        return response.data;
    },

    shareProject: async (id) => {
        const response = await api.put(`/projects/${id}/share`);
        return response.data;
    },

    viewProject: async (id) => {
        const response = await api.put(`/projects/${id}/view`);
        return response.data;
    },
};
