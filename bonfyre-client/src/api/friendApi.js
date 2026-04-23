import api from './axios';

export const friendApi = {
  /**
   * Send a friend request to another user.
   * @param {number} addresseeId - target user's ID
   */
  sendRequest: async (addresseeId) => {
    const response = await api.post('/Friends/request', { addresseeId });
    return response.data;
  },

  /**
   * Accept a pending friend request addressed to you.
   */
  accept: async (friendshipId) => {
    const response = await api.post(`/Friends/${friendshipId}/accept`);
    return response.data;
  },

  /**
   * Reject a pending request, cancel one you sent, or unfriend.
   * Backend deletes the row in all three cases.
   */
  remove: async (friendshipId) => {
    await api.delete(`/Friends/${friendshipId}`);
  },

  /**
   * List all accepted friends.
   */
  listFriends: async () => {
    const response = await api.get('/Friends');
    return response.data;
  },

  /**
   * List both incoming and outgoing pending requests.
   */
  listPending: async () => {
    const response = await api.get('/Friends/requests');
    return response.data;
  },

  /**
   * Get the relationship state between current user and another user.
   * @returns {{state: string, friendshipId: number|null}}
   */
  getRelationship: async (otherUserId) => {
    const response = await api.get(`/Friends/status/${otherUserId}`);
    return response.data;
  },
};