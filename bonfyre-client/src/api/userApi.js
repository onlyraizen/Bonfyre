import api from './axios';

export const userApi = {
  getById: async (id) => {
    const response = await api.get(`/Users/${id}`);
    return response.data;
  },

  updateMe: async (updates) => {
    const response = await api.put('/Users/me', updates);
    return response.data;
  },

  search: async (query) => {
    const response = await api.get('/Users/search', { params: { q: query } });
    return response.data;
  },

  getSuggestions: async (limit = 5) => {
    const response = await api.get('/Users/suggestions', { params: { limit } });
    return response.data;
  },

  removeAvatar: async () => {
    const response = await api.delete('/Users/me/avatar');
    return response.data;
  },

  removeBanner: async () => {
    const response = await api.delete('/Users/me/banner');
    return response.data;
  },
};