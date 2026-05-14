import api from './api';
import { Announcement, CreateAnnouncementRequest } from '../types';

export const announcementService = {
  getAllAnnouncements: async (): Promise<Announcement[]> => {
    const response = await api.get<Announcement[]>('/announcements');
    return response.data;
  },

  createAnnouncement: async (data: CreateAnnouncementRequest): Promise<Announcement> => {
    const response = await api.post<Announcement>('/announcements', data);
    return response.data;
  },

  deleteAnnouncement: async (id: number): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/announcements/${id}`);
    return response.data;
  },
};
