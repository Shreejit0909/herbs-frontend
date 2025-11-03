import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Default to localhost if env var not set, or use production URL
const BACKEND_BASE_URL = 
  process.env.EXPO_PUBLIC_BACKEND_URL || 
  'http://localhost:5000';
  
const API_URL = `${BACKEND_BASE_URL}/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await SecureStore.getItemAsync('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, logout user
      await SecureStore.deleteItemAsync('auth_token');
      // You can trigger a logout action here
    }
    return Promise.reject(error);
  }
);

export default api;