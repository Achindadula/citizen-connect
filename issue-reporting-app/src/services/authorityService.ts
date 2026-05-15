import api from './api';
import { AuthorityProfile, IssueAuthority, AssignAuthorityRequest, UpdateAuthorityStatusRequest } from '../types';

export const authorityService = {
  getAuthorities: async (category?: string): Promise<AuthorityProfile[]> => {
    const params = category ? `?category=${encodeURIComponent(category)}` : '';
    const response = await api.get<AuthorityProfile[]>(`/issueauthority/authorities${params}`);
    return response.data;
  },

  assignAuthority: async (issueId: number, data: AssignAuthorityRequest): Promise<IssueAuthority> => {
    const response = await api.post<IssueAuthority>(`/issueauthority/issues/${issueId}/assign`, data);
    return response.data;
  },

  removeAssignment: async (assignmentId: number): Promise<void> => {
    await api.delete(`/issueauthority/${assignmentId}`);
  },

  updateAssignmentStatus: async (assignmentId: number, data: UpdateAuthorityStatusRequest): Promise<void> => {
    await api.put(`/issueauthority/${assignmentId}/status`, data);
  },

  getMyAssignments: async (status?: string): Promise<IssueAuthority[]> => {
    const params = status ? `?status=${status}` : '';
    const response = await api.get<IssueAuthority[]>(`/issueauthority/my-assignments${params}`);
    return response.data;
  },
};
