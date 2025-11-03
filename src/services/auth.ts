import api from './api';
import * as SecureStore from 'expo-secure-store';
import { User } from '../types';

interface RegisterData {
  full_name: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
  wallet_address?: string;
  license_number?: string;
  organization_name?: string;
}

interface LoginData {
  email: string;
  password: string;
}

interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export const authService = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post('/auth/register', data);
    await SecureStore.setItemAsync('auth_token', response.data.access_token);
    return response.data;
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post('/auth/login', data);
    await SecureStore.setItemAsync('auth_token', response.data.access_token);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await SecureStore.deleteItemAsync('auth_token');
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  getToken: async (): Promise<string | null> => {
    return await SecureStore.getItemAsync('auth_token');
  },
};