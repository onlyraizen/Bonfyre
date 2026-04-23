import api from './axios';

export const authApi = {
  /**
   * Register a new user account.
   * @returns {Promise<{token: string, user: object}>}
   */
  register: async ({ username, email, password, displayName }) => {
    const response = await api.post('/Auth/register', {
      username,
      email,
      password,
      displayName,
    });
    return response.data;
  },

  /**
   * Log in with username/email + password.
   * @returns {Promise<{token: string, user: object}>}
   */
  login: async ({ usernameOrEmail, password }) => {
    const response = await api.post('/Auth/login', {
      usernameOrEmail,
      password,
    });
    return response.data;
  },

  /**
   * Get currently authenticated user's profile.
   * Requires token in axios interceptor.
   */
  me: async () => {
    const response = await api.get('/Auth/me');
    return response.data;
  },
};