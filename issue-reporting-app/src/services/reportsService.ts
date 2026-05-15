import api from './api';
import {
  ResolutionTimeReport, AuthorityPerformance, CitizenEngagementReport,
  SlaBreachReport, IssueLocation,
} from '../types';

export interface ReportFilters {
  fromDate?: string;
  toDate?: string;
  category?: string;
}

const buildQuery = (filters?: ReportFilters): string => {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.fromDate) params.append('fromDate', filters.fromDate);
  if (filters.toDate) params.append('toDate', filters.toDate);
  if (filters.category) params.append('category', filters.category);
  const qs = params.toString();
  return qs ? `?${qs}` : '';
};

export const reportsService = {
  getResolutionTime: async (filters?: ReportFilters): Promise<ResolutionTimeReport> => {
    const response = await api.get<ResolutionTimeReport>(
      `/reports/resolution-time${buildQuery(filters)}`
    );
    return response.data;
  },

  getAuthorityPerformance: async (filters?: ReportFilters): Promise<AuthorityPerformance[]> => {
    const response = await api.get<AuthorityPerformance[]>(
      `/reports/authority-performance${buildQuery(filters)}`
    );
    return response.data;
  },

  getCitizenEngagement: async (filters?: ReportFilters): Promise<CitizenEngagementReport> => {
    const response = await api.get<CitizenEngagementReport>(
      `/reports/citizen-engagement${buildQuery(filters)}`
    );
    return response.data;
  },

  getSlaBreach: async (thresholdDays: number): Promise<SlaBreachReport> => {
    const response = await api.get<SlaBreachReport>(
      `/reports/sla-breach?thresholdDays=${thresholdDays}`
    );
    return response.data;
  },

  getIssueLocations: async (
    filters?: ReportFilters & { status?: string },
  ): Promise<IssueLocation[]> => {
    const params = new URLSearchParams();
    if (filters?.fromDate) params.append('fromDate', filters.fromDate);
    if (filters?.toDate) params.append('toDate', filters.toDate);
    if (filters?.category) params.append('category', filters.category);
    if (filters?.status) params.append('status', filters.status);
    const qs = params.toString();
    const response = await api.get<IssueLocation[]>(
      `/reports/issue-locations${qs ? `?${qs}` : ''}`
    );
    return response.data;
  },
};
