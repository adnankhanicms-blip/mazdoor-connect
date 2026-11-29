export type UserRole = 'employer' | 'worker' | 'admin';
export type AvailabilityStatus = 'available' | 'busy';
export type JobStatus = 'open' | 'in_progress' | 'completed' | 'cancelled';
export type ApplicationStatus = 'pending' | 'hired' | 'rejected' | 'completed';
export type NotificationType = 'application' | 'hired' | 'rejected' | 'completed' | 'message' | 'approval' | 'system';
export type LanguageCode = 'en' | 'ur' | 'ps';

export type ScreenId =
  | 'landing'
  | 'auth'
  | 'role-select'
  | 'employer-dashboard'
  | 'worker-dashboard'
  | 'find-workers'
  | 'find-jobs'
  | 'worker-profile'
  | 'post-job'
  | 'job-details'
  | 'my-applications'
  | 'my-jobs'
  | 'messages'
  | 'notifications'
  | 'reviews'
  | 'user-profile'
  | 'admin-dashboard';

export interface UserProfile {
  uid: string;
  fullName: string;
  phone: string;
  email?: string;
  role: UserRole;
  province?: string;
  district?: string;
  city: string;
  area?: string;
  photoUrl?: string;
  isBlocked: boolean;
  preferredLang?: LanguageCode;
  createdAt: any;
  updatedAt: any;
}

export interface WorkerProfile {
  uid: string;
  fullName: string;
  age?: number;
  province: string;
  district: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  categories: string[];
  skills: string[];
  experienceYears: number;
  dailyWagePKR: number;
  availability: AvailabilityStatus;
  bio?: string;
  photoUrl?: string;
  isApproved: boolean;
  isBlocked: boolean;
  ratingAvg: number;
  ratingCount: number;
  completedJobsCount: number;
  createdAt: any;
  updatedAt: any;
}

export interface JobPosting {
  id: string;
  employerId: string;
  employerName: string;
  title: string;
  category: string;
  description: string;
  province: string;
  district: string;
  city: string;
  area: string;
  lat?: number;
  lng?: number;
  requiredWorkers: number;
  hiredCount: number;
  workingHours: string;
  dailyWagePKR: number;
  status: JobStatus;
  createdAt: any;
  updatedAt: any;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  workerId: string;
  workerName: string;
  workerCity?: string;
  workerArea?: string;
  workerCategory?: string;
  workerWagePKR?: number;
  employerId: string;
  employerName: string;
  coverNote?: string;
  proposedWagePKR: number;
  status: ApplicationStatus;
  createdAt: any;
  updatedAt: any;
}

export interface WorkerReview {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  employerName: string;
  rating: number;
  comment: string;
  isPublic: boolean;
  createdAt: any;
}

export interface LabourCategory {
  id: string;
  slug: string;
  name: string;
  nameUr: string;
  namePs: string;
  isActive: boolean;
  sortOrder: number;
  createdAt?: any;
}

export interface AppNotification {
  id: string;
  userId: string;
  senderId: string;
  type: NotificationType;
  title: string;
  body: string;
  linkScreen?: string;
  relatedId?: string;
  isRead: boolean;
  createdAt: any;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantA: string;
  participantB: string;
  participantAName: string;
  participantBName: string;
  lastMessage: string;
  lastMessageAt: any;
  createdAt: any;
  updatedAt: any;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: any;
}

export interface UserReport {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reportedUserName: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: any;
  updatedAt: any;
}

export interface UserBlock {
  id: string;
  blockerId: string;
  blockedUserId: string;
  createdAt: any;
}
