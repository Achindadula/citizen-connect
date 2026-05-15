import api from './api';
import { DashboardStats, CategoryBreakdown, Issue } from '../types';

export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await api.get<DashboardStats>('/dashboard/stats');
    return response.data;
  },

  getCategoryBreakdown: async (): Promise<CategoryBreakdown[]> => {
    const response = await api.get<CategoryBreakdown[]>('/dashboard/category-breakdown');
    return response.data;
  },

  getRecentIssues: async (count: number = 10): Promise<Issue[]> => {
    const response = await api.get<Issue[]>(`/dashboard/recent-issues?count=${count}`);
    return response.data;
  },
};
