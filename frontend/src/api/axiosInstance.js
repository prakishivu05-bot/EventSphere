import axios from 'axios';
import { useAuthStore } from '../stores/useAuthStore';

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Inject JWT token into headers
axiosInstance.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Centralized error handling
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    // Check if user is unauthorized (token expired / invalid)
    if (error.response && error.response.status === 401) {
      // Trigger logout to clean store state
      useAuthStore.getState().logout();
    }
    
    // Normalize error payload structure for frontend consumption
    const message = error.response?.data?.message || 'Something went wrong. Please try again.';
    return Promise.reject({
      ...error,
      message,
    });
  }
);

export default axiosInstance;
