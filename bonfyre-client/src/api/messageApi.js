import api from './axios';

export const messageApi = {
  getConversations: async () => {
    const response = await api.get('/Messages');
    return response.data;
  },

  getThread: async (friendId) => {
    const response = await api.get(`/Messages/${friendId}`);
    return response.data;
  },

  send: async (receiverId, content) => {
    const response = await api.post('/Messages', { receiverId, content });
    return response.data;
  },

  markAsRead: async (senderId) => {
    await api.put(`/Messages/read/${senderId}`);
  },

  markAsUnread: async (messageId) => {
    await api.put(`/Messages/unread/${messageId}`);
  },

  getUnreadCount: async () => {
    const response = await api.get('/Messages/unread-count');
    return response.data;
  },
};