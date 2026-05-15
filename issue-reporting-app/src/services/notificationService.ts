import api from './api';
import { Notification } from '../types';

export const notificationService = {
  getMyNotifications: async (): Promise<Notification[]> => {
    const response = await api.get<Notification[]>('/notifications/my');
    return response.data;
  },

  markAsRead: async (id: number): Promise<{ message: string }> => {
    const response = await api.put<{ message: string }>(`/notifications/${id}/read`);
    return response.data;
  },
};
