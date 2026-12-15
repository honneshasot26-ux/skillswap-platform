import { createInitialDatabase, INITIAL_CREDITS } from '../data/initialData';
import {
  AppNotification,
  Booking,
  CreateOfferInput,
  LedgerAudit,
  Member,
  ServiceResult,
  SkillOffer,
  SkillSwapDatabase,
  TimeSlot,
  Transaction,
  ValidationResult,
} from '../types';

const STORAGE_KEY = 'skillswap_persistent_db_v1';
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const MAX_ACTIVE_BOOKINGS = 3;

function cloneDb(db: SkillSwapDatabase): SkillSwapDatabase {
  return JSON.parse(JSON.stringify(db)) as SkillSwapDatabase;
}

function saveDb(db: SkillSwapDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (err) {
    console.error('Failed to persist SkillSwap database to LocalStorage:', err);
  }
}

function loadRawDb(): SkillSwapDatabase | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SkillSwapDatabase;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.offers) ||
      !Array.isArray(parsed.bookings) ||
      !Array.isArray(parsed.transactions)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function initializeDemoData(): SkillSwapDatabase {
  const existing = loadRawDb();
  if (existing) {
    return existing;
  }
  const fresh = createInitialDatabase(Date.now());
  saveDb(fresh);
  return fresh;
}

export function getDatabase(): SkillSwapDatabase {
  return initializeDemoData();
}

export function getEffectiveNowMs(db: SkillSwapDatabase): number {
  return Date.now() + (db.clockOffsetMs || 0);
}

export function setClockOffset(offsetMs: number): SkillSwapDatabase {
  const db = cloneDb(getDatabase());
  db.clockOffsetMs = offsetMs;
  saveDb(db);
  return db;
}

export function resetDemoData(): SkillSwapDatabase {
  const fresh = createInitialDatabase(Date.now());
  saveDb(fresh);
  return fresh;
}

export function switchActiveMember(memberId: string): ServiceResult<SkillSwapDatabase> {
  const db = cloneDb(getDatabase());
  const exists = db.members.some((m) => m.id === memberId);
  if (!exists) {
    return { success: false, error: 'Selected member was not found.' };
  }
  db.activeMemberId = memberId;
  saveDb(db);
  return { success: true, data: db };
}

export function getMemberBalance(memberId: string, dbOverride?: SkillSwapDatabase): number {
  const db = dbOverride ?? getDatabase();
  const member = db.members.find((m) => m.id === memberId);
  const initial = member ? member.initialCredits : INITIAL_CREDITS;
  const ledgerSum = db.transactions
    .filter((t) => t.memberId === memberId)
    .reduce((sum, t) => sum + t.amount, 0);
  return initial + ledgerSum;
}

export function getMemberTransactions(
  memberId: string,
  dbOverride?: SkillSwapDatabase
): Transaction[] {
  const db = dbOverride ?? getDatabase();
  return db.transactions
    .filter((t) => t.memberId === memberId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

export function validateLedger(memberId: string, dbOverride?: SkillSwapDatabase): LedgerAudit {
  const db = dbOverride ?? getDatabase();
  const member = db.members.find((m) => m.id === memberId);
  const initialCredits = member ? member.initialCredits : INITIAL_CREDITS;
  const memberTxs = db.transactions.filter((t) => t.memberId === memberId);
  const transactionSum = memberTxs.reduce((acc, tx) => acc + tx.amount, 0);
  const expectedBalance = initialCredits + transactionSum;
  const storedBalance = member ? member.walletBalance : 0;

  return {
    valid: expectedBalance === storedBalance && storedBalance >= 0,
    initialCredits,
    transactionSum,
    expectedBalance,
    storedBalance,
    transactionCount: memberTxs.length,
  };
}

function syncMemberWalletFromLedger(db: SkillSwapDatabase, memberId: string): void {
  const member = db.members.find((m) => m.id === memberId);
  if (!member) return;
  member.walletBalance = getMemberBalance(memberId, db);
}

function appendNotification(
  db: SkillSwapDatabase,
  memberId: string,
  title: string,
  message: string,
  type: AppNotification['type'],
  nowMs: number
): void {
  db.notifications.unshift({
    id: `notif-${nowMs}-${Math.random().toString(36).slice(2, 7)}`,
    memberId,
    title,
    message,
    type,
    timestamp: new Date(nowMs).toISOString(),
    read: false,
  });
  if (db.notifications.length > 40) {
    db.notifications = db.notifications.slice(0, 40);
  }
}

export function markAllNotificationsRead(memberId: string): SkillSwapDatabase {
  const db = cloneDb(getDatabase());
  db.notifications = db.notifications.map((n) =>
    n.memberId === memberId || n.memberId === 'all' ? { ...n, read: true } : n
  );
  saveDb(db);
  return db;
}

export function validateBooking(
  memberId: string,
  offerId: string,
  slotId: string,
  dbOverride?: SkillSwapDatabase
): ValidationResult {
  const db = dbOverride ?? getDatabase();
  const nowMs = getEffectiveNowMs(db);

  const member = db.members.find((m) => m.id === memberId);
  if (!member) {
    return { valid: false, error: 'Member account not found.' };
  }

  const offer = db.offers.find((o) => o.id === offerId);
  if (!offer) {
    return { valid: false, error: 'Skill offer not found.' };
  }

  // Self-booking restriction
  if (offer.mentorId === memberId) {
    return { valid: false, error: 'You cannot book your own offer.' };
  }

  // Fully booked offer check
  const openSlots = offer.slots.filter((s) => !s.isBooked);
  if (openSlots.length === 0) {
    return { valid: false, error: 'This offer is fully booked.' };
  }

  const slot = offer.slots.find((s) => s.id === slotId);
  if (!slot) {
    return { valid: false, error: 'Selected time slot was not found.' };
  }

  // Slot availability check
  if (slot.isBooked) {
    return { valid: false, error: 'This slot is no longer available.' };
  }

  // Past session check
  const newStart = new Date(slot.startTime).getTime();
  const newEnd = new Date(slot.endTime).getTime();
  if (newStart <= nowMs) {
    return { valid: false, error: 'This session is in the past.' };
  }

  // Maximum active bookings check (Completed and Cancelled do not count)
  const activeLearnerBookings = db.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  );
  if (activeLearnerBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      valid: false,
      error: 'You have reached the maximum limit of three active bookings.',
    };
  }

  // Overlapping interval check: newStart < existingEnd AND existingStart < newEnd
  const hasOverlap = activeLearnerBookings.some((existing) => {
    const existingStart = new Date(existing.startTime).getTime();
    const existingEnd = new Date(existing.endTime).getTime();
    return newStart < existingEnd && existingStart < newEnd;
  });
  if (hasOverlap) {
    return { valid: false, error: 'You already have a session during this time.' };
  }

  // Sufficient credits check
  const currentBalance = getMemberBalance(memberId, db);
  if (currentBalance < offer.creditCost) {
    return { valid: false, error: 'Insufficient credits.' };
  }

  return { valid: true };
}

export function createBooking(
  memberId: string,
  offerId: string,
  slotId: string
): ServiceResult<{ db: SkillSwapDatabase; booking: Booking }> {
  const db = cloneDb(getDatabase());
  const validation = validateBooking(memberId, offerId, slotId, db);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }

  const nowMs = getEffectiveNowMs(db);
  const member = db.members.find((m) => m.id === memberId)!;
  const offer = db.offers.find((o) => o.id === offerId)!;
  const slot = offer.slots.find((s) => s.id === slotId)!;

  const bookingSeq = String(db.nextBookingSeq).padStart(5, '0');
  const bookingId = `SS-2026-${bookingSeq}`;
  db.nextBookingSeq += 1;

  const txSeq = String(db.nextTransactionSeq).padStart(5, '0');
  const txId = `TX-2026-${txSeq}`;
  db.nextTransactionSeq += 1;

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    skillTitle: offer.title,
    category: offer.category,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    learnerId: member.id,
    learnerName: member.name,
    startTime: slot.startTime,
    endTime: slot.endTime,
    duration: offer.duration,
    creditCost: offer.creditCost,
    status: 'Booked',
    createdAt: new Date(nowMs).toISOString(),
  };

  // Mark slot occupied
  slot.isBooked = true;
  slot.bookedByBookingId = bookingId;
  slot.bookedByLabel = member.name;

  // Record booking
  db.bookings.unshift(newBooking);

  // Append negative Booking ledger entry (mentor credits are NOT awarded here!)
  db.transactions.unshift({
    id: txId,
    memberId: member.id,
    type: 'Booking',
    amount: -offer.creditCost,
    timestamp: new Date(nowMs).toISOString(),
    bookingId,
    description: `Booked "${offer.title}" with ${offer.mentorName}`,
  });

  // Synchronize learner wallet balance strictly from ledger
  syncMemberWalletFromLedger(db, member.id);

  appendNotification(
    db,
    member.id,
    'Booking Confirmed',
    `Booked "${offer.title}" (${bookingId}). ${offer.creditCost} credits deducted from your wallet.`,
    'success',
    nowMs
  );

  appendNotification(
    db,
    offer.mentorId,
    'New Session Booked',
    `${member.name} booked your "${offer.title}" session (${bookingId}).`,
    'info',
    nowMs
  );

  saveDb(db);
  return {
    success: true,
    message: 'Booking confirmed successfully! Credits deducted from your wallet.',
    data: { db, booking: newBooking },
  };
}

export function calculateRefund(session: Booking, nowMs?: number): number {
  const effectiveNow = nowMs ?? getEffectiveNowMs(getDatabase());
  const startMs = new Date(session.startTime).getTime();
  const timeUntilStart = startMs - effectiveNow;
  if (timeUntilStart >= TWO_HOURS_MS) {
    return session.creditCost;
  }
  return Math.floor(session.creditCost * 0.5);
}

export function cancelBooking(
  bookingId: string
): ServiceResult<{ db: SkillSwapDatabase; refundAmount: number }> {
  const db = cloneDb(getDatabase());
  const nowMs = getEffectiveNowMs(db);

  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { success: false, error: 'Booking record not found.' };
  }

  if (booking.status === 'Completed') {
    return { success: false, error: 'Completed sessions cannot be cancelled.' };
  }

  if (booking.status === 'Cancelled') {
    return { success: false, error: 'This session is already cancelled.' };
  }

  // Prevent duplicate refund ledger entries
  const alreadyRefunded = db.transactions.some(
    (t) => t.bookingId === booking.id && t.type === 'Refund'
  );
  if (alreadyRefunded) {
    return { success: false, error: 'Refund has already been processed for this booking.' };
  }

  const refundAmount = calculateRefund(booking, nowMs);

  booking.status = 'Cancelled';
  booking.cancelledAt = new Date(nowMs).toISOString();
  booking.refundAmount = refundAmount;

  // Release the associated slot
  const offer = db.offers.find((o) => o.id === booking.offerId);
  if (offer) {
    const slot = offer.slots.find((s) => s.id === booking.slotId);
    if (slot) {
      slot.isBooked = false;
      delete slot.bookedByBookingId;
      delete slot.bookedByLabel;
    }
  }

  const txSeq = String(db.nextTransactionSeq).padStart(5, '0');
  const txId = `TX-2026-${txSeq}`;
  db.nextTransactionSeq += 1;

  const isFullRefund = refundAmount === booking.creditCost;
  db.transactions.unshift({
    id: txId,
    memberId: booking.learnerId,
    type: 'Refund',
    amount: refundAmount,
    timestamp: new Date(nowMs).toISOString(),
    bookingId: booking.id,
    description: `${isFullRefund ? 'Full' : 'Late (<2h)'} refund for "${booking.skillTitle}"`,
  });

  syncMemberWalletFromLedger(db, booking.learnerId);

  appendNotification(
    db,
    booking.learnerId,
    'Session Cancelled',
    `Session ${booking.id} cancelled. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded to your wallet.`,
    'info',
    nowMs
  );

  saveDb(db);
  return {
    success: true,
    message: `Session cancelled successfully. ${refundAmount} credit${refundAmount === 1 ? '' : 's'} refunded to your wallet.`,
    data: { db, refundAmount },
  };
}

export function completeSession(
  bookingId: string
): ServiceResult<{ db: SkillSwapDatabase; earnedCredits: number }> {
  const db = cloneDb(getDatabase());
  const nowMs = getEffectiveNowMs(db);

  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { success: false, error: 'Booking record not found.' };
  }

  if (booking.status === 'Cancelled') {
    return { success: false, error: 'This session is cancelled.' };
  }

  if (booking.status === 'Completed') {
    return { success: false, error: 'This session is already completed.' };
  }

  const alreadyEarned = db.transactions.some(
    (t) => t.bookingId === booking.id && t.type === 'Earning'
  );
  if (alreadyEarned) {
    return { success: false, error: 'Credits have already been awarded for this session.' };
  }

  const startMs = new Date(booking.startTime).getTime();
  if (nowMs < startMs) {
    return { success: false, error: 'Session has not started yet.' };
  }

  booking.status = 'Completed';
  booking.completedAt = new Date(nowMs).toISOString();

  const txSeq = String(db.nextTransactionSeq).padStart(5, '0');
  const txId = `TX-2026-${txSeq}`;
  db.nextTransactionSeq += 1;

  db.transactions.unshift({
    id: txId,
    memberId: booking.mentorId,
    type: 'Earning',
    amount: booking.creditCost,
    timestamp: new Date(nowMs).toISOString(),
    bookingId: booking.id,
    description: `Earned teaching "${booking.skillTitle}" to ${booking.learnerName}`,
  });

  syncMemberWalletFromLedger(db, booking.mentorId);

  appendNotification(
    db,
    booking.mentorId,
    'Session Completed',
    `Marked "${booking.skillTitle}" completed. +${booking.creditCost} credits added to your wallet.`,
    'success',
    nowMs
  );

  appendNotification(
    db,
    booking.learnerId,
    'Rate Your Session',
    `Your "${booking.skillTitle}" session is marked completed. You can now rate ${booking.mentorName}.`,
    'info',
    nowMs
  );

  saveDb(db);
  return {
    success: true,
    message: 'Session completed successfully! Credits added to your wallet.',
    data: { db, earnedCredits: booking.creditCost },
  };
}

export function createOffer(
  memberId: string,
  input: CreateOfferInput
): ServiceResult<{ db: SkillSwapDatabase; offer: SkillOffer }> {
  const db = cloneDb(getDatabase());
  const nowMs = getEffectiveNowMs(db);

  const member = db.members.find((m) => m.id === memberId);
  if (!member) {
    return { success: false, error: 'Mentor account not found.' };
  }

  const title = input.title.trim();
  const description = input.description.trim();

  if (!title) {
    return { success: false, error: 'Skill title cannot be empty.' };
  }
  if (!description) {
    return { success: false, error: 'Description cannot be empty.' };
  }
  if (!input.category) {
    return { success: false, error: 'Please select a skill category.' };
  }
  if (!input.level) {
    return { success: false, error: 'Please select a skill level.' };
  }
  if (input.duration !== 30 && input.duration !== 60) {
    return { success: false, error: 'Duration must be 30 or 60 minutes.' };
  }
  if (!Number.isInteger(input.creditCost) || input.creditCost < 1 || input.creditCost > 5) {
    return { success: false, error: 'Credit cost must be between 1 and 5 credits.' };
  }
  if (!Array.isArray(input.slotStartTimes) || input.slotStartTimes.length === 0) {
    return { success: false, error: 'Please add at least one available time slot.' };
  }

  const seenTimes = new Set<number>();
  const builtSlots: TimeSlot[] = [];
  const offerId = `offer-${String(db.nextOfferSeq).padStart(2, '0')}`;

  for (let i = 0; i < input.slotStartTimes.length; i++) {
    const startMs = new Date(input.slotStartTimes[i]).getTime();
    if (Number.isNaN(startMs)) {
      return { success: false, error: 'One or more time slots have an invalid date/time.' };
    }
    if (startMs <= nowMs) {
      return { success: false, error: 'Past time slots are not allowed.' };
    }
    if (seenTimes.has(startMs)) {
      return { success: false, error: 'Duplicate time slots are not allowed.' };
    }
    seenTimes.add(startMs);
    const endMs = startMs + input.duration * 60 * 1000;
    builtSlots.push({
      id: `${offerId}-slot-${i + 1}`,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(endMs).toISOString(),
      isBooked: false,
    });
  }

  builtSlots.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  db.nextOfferSeq += 1;

  const newOffer: SkillOffer = {
    id: offerId,
    title,
    mentorId: member.id,
    mentorName: member.name,
    category: input.category,
    level: input.level,
    duration: input.duration,
    creditCost: input.creditCost,
    averageRating: 0,
    ratingCount: 0,
    description,
    slots: builtSlots,
    createdAt: new Date(nowMs).toISOString(),
  };

  db.offers.unshift(newOffer);

  appendNotification(
    db,
    member.id,
    'Offer Published',
    `Your skill offer "${title}" is now live in the Skill Marketplace with ${builtSlots.length} open slot${builtSlots.length === 1 ? '' : 's'}.`,
    'success',
    nowMs
  );

  saveDb(db);
  return {
    success: true,
    message: 'Skill offer created successfully.',
    data: { db, offer: newOffer },
  };
}

export function submitRating(
  bookingId: string,
  rating: number
): ServiceResult<{ db: SkillSwapDatabase; newAverage: number }> {
  const db = cloneDb(getDatabase());
  const nowMs = getEffectiveNowMs(db);

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { success: false, error: 'Rating must be between 1 and 5 stars.' };
  }

  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) {
    return { success: false, error: 'Booking record not found.' };
  }

  if (booking.status !== 'Completed') {
    return { success: false, error: 'Ratings can only be submitted after session completion.' };
  }

  if (booking.rating !== undefined) {
    return { success: false, error: 'You have already rated this session.' };
  }

  const offer = db.offers.find((o) => o.id === booking.offerId);
  if (!offer) {
    return { success: false, error: 'Associated skill offer not found.' };
  }

  booking.rating = rating;
  booking.ratedAt = new Date(nowMs).toISOString();

  const prevTotal = offer.averageRating * offer.ratingCount;
  const nextCount = offer.ratingCount + 1;
  const nextAverage = Number(((prevTotal + rating) / nextCount).toFixed(2));

  offer.ratingCount = nextCount;
  offer.averageRating = nextAverage;

  appendNotification(
    db,
    booking.mentorId,
    'New Rating Received',
    `${booking.learnerName} rated "${booking.skillTitle}" ${rating}/5 stars.`,
    'success',
    nowMs
  );

  saveDb(db);
  return {
    success: true,
    message: 'Rating submitted successfully.',
    data: { db, newAverage: nextAverage },
  };
}

export function getMentorBookings(memberId: string, dbOverride?: SkillSwapDatabase): Booking[] {
  const db = dbOverride ?? getDatabase();
  return db.bookings
    .filter((b) => b.mentorId === memberId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
}

export function getLearnerSessions(memberId: string, dbOverride?: SkillSwapDatabase): Booking[] {
  const db = dbOverride ?? getDatabase();
  return db.bookings
    .filter((b) => b.learnerId === memberId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getRecommendedOffers(
  memberId: string,
  dbOverride?: SkillSwapDatabase,
  limit = 4
): SkillOffer[] {
  const db = dbOverride ?? getDatabase();
  const learnerBookings = db.bookings.filter((b) => b.learnerId === memberId);
  const preferredCategories = new Set(learnerBookings.map((b) => b.category));

  const eligible = db.offers.filter(
    (o) => o.mentorId !== memberId && o.slots.some((s) => !s.isBooked)
  );

  return eligible
    .sort((a, b) => {
      const aMatch = preferredCategories.has(a.category) ? 1 : 0;
      const bMatch = preferredCategories.has(b.category) ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return b.averageRating - a.averageRating;
    })
    .slice(0, limit);
}

export interface MentorLeaderboardEntry {
  member: Member;
  completedSessions: number;
  totalEarned: number;
  averageRating: number;
}

export function getMentorLeaderboard(dbOverride?: SkillSwapDatabase): MentorLeaderboardEntry[] {
  const db = dbOverride ?? getDatabase();
  return db.members
    .map((member) => {
      const completedSessions = db.bookings.filter(
        (b) => b.mentorId === member.id && b.status === 'Completed'
      ).length;
      const totalEarned = db.transactions
        .filter((t) => t.memberId === member.id && t.type === 'Earning')
        .reduce((sum, t) => sum + t.amount, 0);
      const memberOffers = db.offers.filter((o) => o.mentorId === member.id && o.ratingCount > 0);
      const totalVotes = memberOffers.reduce((s, o) => s + o.ratingCount, 0);
      const weightedAvg =
        totalVotes > 0
          ? Number(
              (
                memberOffers.reduce((s, o) => s + o.averageRating * o.ratingCount, 0) / totalVotes
              ).toFixed(2)
            )
          : 0;
      return {
        member,
        completedSessions,
        totalEarned,
        averageRating: weightedAvg,
      };
    })
    .sort((a, b) => {
      if (b.completedSessions !== a.completedSessions) {
        return b.completedSessions - a.completedSessions;
      }
      return b.averageRating - a.averageRating;
    });
}
