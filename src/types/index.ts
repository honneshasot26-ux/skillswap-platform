export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Music'
  | 'Academics'
  | 'Communication'
  | 'Business'
  | 'Productivity';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType = 'Booking' | 'Refund' | 'Earning';

export interface Member {
  id: string;
  name: string;
  initials: string;
  avatarUrl: string;
  role: string;
  bio: string;
  skills: string[];
  initialCredits: number;
  walletBalance: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO string
  endTime: string;   // ISO string
  isBooked: boolean;
  bookedByBookingId?: string;
  bookedByLabel?: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  mentorId: string;
  mentorName: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number; // 1 to 5
  averageRating: number;
  ratingCount: number;
  description: string;
  slots: TimeSlot[];
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., SS-2026-00001
  offerId: string;
  slotId: string;
  skillTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  startTime: string;
  endTime: string;
  duration: SessionDuration;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  refundAmount?: number;
  rating?: number;
  ratedAt?: string;
}

export interface Transaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number; // negative for Booking, positive for Refund / Earning
  timestamp: string;
  bookingId: string;
  description: string;
}

export interface AppNotification {
  id: string;
  memberId: string;
  title: string;
  message: string;
  type: 'success' | 'info' | 'warning';
  timestamp: string;
  read: boolean;
}

export interface SkillSwapDatabase {
  version: number;
  activeMemberId: string;
  nextBookingSeq: number;
  nextTransactionSeq: number;
  nextOfferSeq: number;
  clockOffsetMs: number;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  transactions: Transaction[];
  notifications: AppNotification[];
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export interface ServiceResult<T = undefined> {
  success: boolean;
  error?: string;
  message?: string;
  data?: T;
}

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: string[]; // ISO strings
}

export interface LedgerAudit {
  valid: boolean;
  initialCredits: number;
  transactionSum: number;
  expectedBalance: number;
  storedBalance: number;
  transactionCount: number;
}
