import api from './api';
import { AuthorityProfile, CreateAuthorityRequest } from '../types';

export const authoritiesService = {
  getAll: async (): Promise<AuthorityProfile[]> => {
    const response = await api.get<AuthorityProfile[]>('/authorities');
    return response.data;
  },

  create: async (data: CreateAuthorityRequest): Promise<AuthorityProfile> => {
    const response = await api.post<AuthorityProfile>('/authorities', data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await api.delete(`/authorities/${id}`);
  },
};
