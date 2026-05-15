// User types
export interface User {
  id: number;
  fullName: string;
  email: string;
  role: 'Citizen' | 'Officer' | 'Admin' | 'Authority';
  phoneNumber?: string;
  createdAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}

export interface UpdateProfileRequest {
  fullName: string;
  phoneNumber?: string;
  currentPassword?: string;
  newPassword?: string;
}

export interface AuthResponse {
  token: string;
  user: {
    userId: number;
    fullName: string;
    email: string;
    role: string;
  };
}

// Issue types
export type IssueStatus = 'Pending' | 'Assigned' | 'InProgress' | 'Resolved' | 'Rejected';
export type IssueCategory = 'Road' | 'Trash' | 'Water' | 'Streetlight' | 'Other';

export interface StatusHistory {
  id: number;
  oldStatus: string;
  newStatus: string;
  changedBy: number;
  changedByName: string;
  changedAt: string;
  note?: string;
}

export interface Issue {
  id: number;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  photoUrls?: string[];
  latitude?: number;
  longitude?: number;
  address?: string;
  userId: number;
  userName: string;
  assignedOfficerId?: number;
  assignedOfficerName?: string;
  createdAt: string;
  updatedAt: string;
  statusHistories: StatusHistory[];
  authorities?: IssueAuthority[];
}

export interface AuthorityProfile {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string;
  createdAt: string;
  authorityType: string;
  district: string;
  category: string;
  displayName: string;
}

export interface CreateAuthorityRequest {
  fullName: string;
  email: string;
  phoneNumber?: string;
  authorityType: string;
  district: string;
  category: string;
}

export interface IssueAuthority {
  id: number;
  issueId: number;
  issueTitle: string;
  issueCategory: string;
  issueStatus: string;
  issueAddress: string;
  authorityUserId: number;
  authorityName: string;
  authorityEmail: string;
  authorityType: string;
  authorityDistrict: string;
  note?: string;
  status: 'Assigned' | 'InProgress' | 'Resolved';
  assignedAt: string;
  updatedAt: string;
}

export interface AssignAuthorityRequest {
  authorityUserId: number;
  note?: string;
}

export interface UpdateAuthorityStatusRequest {
  status: 'Assigned' | 'InProgress' | 'Resolved';
  note?: string;
}

export interface CreateIssueRequest {
  title: string;
  description: string;
  category: IssueCategory;
  photos?: File[];
  latitude?: number;
  longitude?: number;
  address?: string;
}

export interface UpdateIssueStatusRequest {
  status: IssueStatus;
  note?: string;
  assignedOfficerId?: number;
}

// Dashboard types
export interface DashboardStats {
  totalIssues: number;
  pendingIssues: number;
  inProgressIssues: number;
  resolvedIssues: number;
  rejectedIssues: number;
}

export interface CategoryBreakdown {
  category: string;
  count: number;
}

// Report types
export interface CategoryResolution {
  category: string;
  resolvedCount: number;
  averageHours: number;
}

export interface ResolutionTimeReport {
  resolvedCount: number;
  averageHours: number;
  medianHours: number;
  fastestHours: number;
  slowestHours: number;
  byCategory: CategoryResolution[];
}

export interface CategoryEngagement {
  category: string;
  totalIssues: number;
  uniqueReporters: number;
  resolvedCount: number;
  resolutionRate: number;
}

export interface TopReporter {
  userId: number;
  fullName: string;
  email: string;
  issueCount: number;
  resolvedCount: number;
}

export interface CitizenEngagementReport {
  categoryBreakdown: CategoryEngagement[];
  topReporters: TopReporter[];
  totalCitizens: number;
  reportingCitizens: number;
}

export interface SlaBreachItem {
  issueId: number;
  title: string;
  category: string;
  status: string;
  createdAt: string;
  daysOpen: number;
  daysOverdue: number;
  reporterName: string;
  authorityName?: string;
  district?: string;
}

export interface SlaBreachReport {
  thresholdDays: number;
  totalOpen: number;
  breachingCount: number;
  breachRate: number;
  items: SlaBreachItem[];
}

export interface IssueLocation {
  issueId: number;
  title: string;
  category: string;
  status: string;
  latitude: number;
  longitude: number;
  address: string;
  createdAt: string;
}

export interface AuthorityPerformance {
  authorityId: number;
  authorityName: string;
  email: string;
  authorityType: string;
  district: string;
  category: string;
  assignedCount: number;
  resolvedCount: number;
  inProgressCount: number;
  pendingCount: number;
  averageResolutionHours: number;
  averageRating: number;
  ratingCount: number;
}

// Notification types
export interface Notification {
  id: number;
  userId: number;
  issueId: number;
  message: string;
  isRead: boolean;
  createdAt: string;
}

// Announcement types
export interface Announcement {
  id: number;
  title: string;
  content: string;
  postedBy: number;
  postedByName: string;
  createdAt: string;
}

export interface CreateAnnouncementRequest {
  title: string;
  content: string;
}

// Feedback types
export interface Feedback {
  id: number;
  issueId: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface CreateFeedbackRequest {
  issueId: number;
  rating: number;
  comment: string;
}

// User management types
export interface UserStats {
  totalUsers: number;
  citizenCount: number;
  officerCount: number;
  adminCount: number;
  authorityCount: number;
}

export interface CreateUserRequest {
  fullName: string;
  email: string;
  password: string;
  role: 'Citizen' | 'Officer' | 'Admin' | 'Authority';
  phoneNumber?: string;
}

export interface UpdateUserRoleRequest {
  role: 'Citizen' | 'Officer' | 'Admin' | 'Authority';
}

// API Response types
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
