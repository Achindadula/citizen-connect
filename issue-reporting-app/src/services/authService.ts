import api from './api';
import { AuthResponse, LoginRequest, RegisterRequest } from '../types';

// Backend response type (what API actually returns)
interface BackendAuthResponse {
  id: number;
  fullName: string;
  email: string;
  role: string;
  token: string;
}

// Transform backend response to frontend format
const transformAuthResponse = (backendData: BackendAuthResponse): AuthResponse => {
  return {
    token: backendData.token,
    user: {
      userId: backendData.id,
      fullName: backendData.fullName,
      email: backendData.email,
      role: backendData.role,
    },
  };
};

export const authService = {
  register: async (userData: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<BackendAuthResponse>('/auth/register', userData);
    const transformedData = transformAuthResponse(response.data);
    
    if (transformedData.token) {
      localStorage.setItem('token', transformedData.token);
      localStorage.setItem('user', JSON.stringify(transformedData));
    }
    return transformedData;
  },

  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<BackendAuthResponse>('/auth/login', credentials);
    const transformedData = transformAuthResponse(response.data);
    
    if (transformedData.token) {
      localStorage.setItem('token', transformedData.token);
      localStorage.setItem('user', JSON.stringify(transformedData));
    }
    return transformedData;
  },

  logout: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: (): AuthResponse | null => {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      const userData = JSON.parse(userStr);
      // Validate structure - ensure it has the nested user object
      if (userData && userData.token && userData.user && userData.user.role) {
        return userData;
      }
      // Invalid structure, clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    } catch (error) {
      // Invalid JSON, clear localStorage
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      return null;
    }
  },
};
