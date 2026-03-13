import api from './api';

let refreshPromise: Promise<string> | null = null;

export const setupTokenRefresh = () => {
  // Intercept 401 responses and try to refresh token
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      // If error is 401 and we haven't already tried to refresh
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          // If a refresh is already in progress, wait for it
          if (!refreshPromise) {
            refreshPromise = refreshToken();
          }

          const newToken = await refreshPromise;
          refreshPromise = null;

          // Update the original request with new token
          originalRequest.headers['Authorization'] = `Bearer ${newToken}`;

          // Retry the original request
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh failed, logout user
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};

const refreshToken = async (): Promise<string> => {
  const refreshToken = localStorage.getItem('refreshToken');

  if (!refreshToken) {
    throw new Error('No refresh token available');
  }

  const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refreshToken }),
  });

  if (!response.ok) {
    throw new Error('Token refresh failed');
  }

  const data = await response.json();
  const newToken = data.data.accessToken;

  // Update stored token
  localStorage.setItem('token', newToken);

  return newToken;
};
