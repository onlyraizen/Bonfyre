import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to every request (when we have one later)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bonfyre_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 Unauthorized globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bonfyre_token');
      // Later: redirect to /login
    }
    return Promise.reject(error);
  }
);

export default api;