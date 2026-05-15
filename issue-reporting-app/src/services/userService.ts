import api from './api';
import { User, UserStats, CreateUserRequest, UpdateProfileRequest } from '../types';

export const userService = {
  // Get all users (Admin only)
  getAllUsers: async (): Promise<User[]> => {
    const response = await api.get<User[]>('/users');
    return response.data;
  },

  // Get user statistics
  getUserStats: async (): Promise<UserStats> => {
    const response = await api.get<UserStats>('/users/stats');
    return response.data;
  },

  // Update user role
  updateUserRole: async (userId: number, role: string): Promise<{ message: string }> => {
    const response = await api.put<{ message: string }>(`/users/${userId}/role`, { role });
    return response.data;
  },

  // Create new user (Admin only)
  createUser: async (userData: CreateUserRequest): Promise<User> => {
    const response = await api.post<User>('/users', userData);
    return response.data;
  },

  // Delete user
  deleteUser: async (userId: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/users/${userId}`);
    return response.data;
  },

  // Get current user profile
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/users/profile');
    return response.data;
  },

  // Update current user profile
  updateProfile: async (data: UpdateProfileRequest): Promise<{ message: string; user: User }> => {
    const response = await api.put<{ message: string; user: User }>('/users/profile', data);
    return response.data;
  },
};
