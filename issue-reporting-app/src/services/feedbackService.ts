import api from './api';
import { Feedback, CreateFeedbackRequest } from '../types';

export const feedbackService = {
  createFeedback: async (data: CreateFeedbackRequest): Promise<Feedback> => {
    const response = await api.post<Feedback>('/feedback', data);
    return response.data;
  },

  getIssueFeedback: async (issueId: number | string): Promise<Feedback[]> => {
    const response = await api.get<Feedback[]>(`/feedback/issue/${issueId}`);
    return response.data;
  },
};
