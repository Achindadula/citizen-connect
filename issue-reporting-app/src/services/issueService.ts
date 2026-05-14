import api from './api';
import { Issue, CreateIssueRequest, UpdateIssueStatusRequest } from '../types';

interface IssueFilters {
  status?: string;
  category?: string;
  userId?: string;
}

export const issueService = {
  getAllIssues: async (filters: IssueFilters = {}): Promise<Issue[]> => {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.category) params.append('category', filters.category);
    if (filters.userId) params.append('userId', filters.userId);
    
    const response = await api.get<Issue[]>(`/issues?${params}`);
    return response.data;
  },

  getIssueById: async (id: number | string): Promise<Issue> => {
    const response = await api.get<Issue>(`/issues/${id}`);
    return response.data;
  },

  createIssue: async (issueData: CreateIssueRequest): Promise<Issue> => {
    const formData = new FormData();
    Object.keys(issueData).forEach((key) => {
      const value = issueData[key as keyof CreateIssueRequest];
      if (key === 'photos' && Array.isArray(value)) {
        (value as File[]).forEach((file) => formData.append('photos', file));
      } else if (value !== undefined) {
        formData.append(key, String(value));
      }
    });

    const response = await api.post<Issue>('/issues', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateIssueStatus: async (id: number | string, statusData: UpdateIssueStatusRequest): Promise<{ message: string }> => {
    const response = await api.put<{ message: string }>(`/issues/${id}/status`, statusData);
    return response.data;
  },

  deleteIssue: async (id: number | string): Promise<{ message: string }> => {
    const response = await api.delete<{ message: string }>(`/issues/${id}`);
    return response.data;
  },

  getMyIssues: async (): Promise<Issue[]> => {
    const response = await api.get<Issue[]>('/issues/my-issues');
    return response.data;
  },
};
