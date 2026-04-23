import api from './axios';

export const postApi = {
  getFeed: async ({ take = 50, skip = 0 } = {}) => {
    const response = await api.get('/Posts/feed', { params: { take, skip } });
    return response.data;
  },

  getByUser: async (userId, { take = 50, skip = 0 } = {}) => {
    const response = await api.get(`/Posts/user/${userId}`, { params: { take, skip } });
    return response.data;
  },

  getById: async (id) => {
    const response = await api.get(`/Posts/${id}`);
    return response.data;
  },

  create: async ({ content, imageUrl }) => {
    const response = await api.post('/Posts', { content, imageUrl });
    return response.data;
  },

  update: async (id, { content, imageUrl, removeImage }) => {
    const response = await api.put(`/Posts/${id}`, { content, imageUrl, removeImage });
    return response.data;
  },

  delete: async (id) => {
    await api.delete(`/Posts/${id}`);
  },

  toggleLike: async (id) => {
    const response = await api.post(`/Posts/${id}/like`);
    return response.data;
  },

  getComments: async (id) => {
    const response = await api.get(`/Posts/${id}/comments`);
    return response.data;
  },

  addComment: async (id, content) => {
    const response = await api.post(`/Posts/${id}/comment`, { content });
    return response.data;
  },

  deleteComment: async (postId, commentId) => {
    await api.delete(`/Posts/${postId}/comment/${commentId}`);
  },
};