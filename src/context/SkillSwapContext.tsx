import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as service from '../services/skillSwapService';
import {
  AppNotification,
  Booking,
  CreateOfferInput,
  Member,
  ServiceResult,
  SkillOffer,
  SkillSwapDatabase,
} from '../types';

export type AppTheme = 'pastel' | 'neutral';

export interface ToastItem {
  id: string;
  title: string;
  message?: string;
  type: 'success' | 'error' | 'info';
}

interface ToastContextValue {
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  notifyToast: (toast: Omit<ToastItem, 'id'>) => void;
}

interface SkillSwapContextValue {
  db: SkillSwapDatabase;
  memberMap: Map<string, Member>;
  activeMember: Member;
  activeBalance: number;
  effectiveNowMs: number;
  clockOffsetHours: number;
  notifications: AppNotification[];
  unreadCount: number;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  notifyToast: (toast: Omit<ToastItem, 'id'>) => void;
  switchMember: (memberId: string) => void;
  bookSlot: (offerId: string, slotId: string) => ServiceResult<{ db: SkillSwapDatabase; booking: Booking }>;
  cancelSession: (bookingId: string) => ServiceResult<{ db: SkillSwapDatabase; refundAmount: number }>;
  completeMentorSession: (bookingId: string) => ServiceResult<{ db: SkillSwapDatabase; earnedCredits: number }>;
  publishOffer: (input: CreateOfferInput) => ServiceResult<{ db: SkillSwapDatabase; offer: SkillOffer }>;
  rateSession: (bookingId: string, rating: number) => ServiceResult<{ db: SkillSwapDatabase; newAverage: number }>;
  resetAllDemoData: () => void;
  markNotificationsRead: () => void;
  shiftDemoClock: (addHours: number) => void;
  resetDemoClock: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);
const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

const VISUAL_THEME_KEY = 'skillswap_visual_theme_v2';

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SkillSwapDatabase>(() => service.initializeDemoData());
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [tick, setTick] = useState<number>(0);
  const [theme, setThemeState] = useState<AppTheme>(() => {
    try {
      const saved = localStorage.getItem(VISUAL_THEME_KEY);
      return saved === 'neutral' ? 'neutral' : 'pastel';
    } catch {
      return 'pastel';
    }
  });

  // Sync data-theme attribute on <html> and persist across refreshes
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark');
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(VISUAL_THEME_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Refresh live time every 30s so countdowns and completion eligibility stay current
  useEffect(() => {
    const timer = window.setInterval(() => setTick((t) => t + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notifyToast = useCallback((toast: Omit<ToastItem, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const setTheme = useCallback(
    (nextTheme: AppTheme) => {
      setThemeState(nextTheme);
      notifyToast({
        type: 'info',
        title: `Theme: ${nextTheme === 'pastel' ? 'Soft Pastel' : 'Clean Neutral'}`,
        message: 'Visual theme preference saved.',
      });
    },
    [notifyToast]
  );

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: AppTheme = prev === 'pastel' ? 'neutral' : 'pastel';
      notifyToast({
        type: 'info',
        title: `Theme: ${next === 'pastel' ? 'Soft Pastel' : 'Clean Neutral'}`,
        message: 'Visual theme preference saved.',
      });
      return next;
    });
  }, [notifyToast]);

  const memberMap = useMemo(() => {
    const map = new Map<string, Member>();
    for (const m of db.members) {
      map.set(m.id, m);
    }
    return map;
  }, [db.members]);

  const activeMember = useMemo(() => {
    return memberMap.get(db.activeMemberId) ?? db.members[0];
  }, [memberMap, db.activeMemberId, db.members]);

  const activeBalance = useMemo(() => {
    return service.getMemberBalance(activeMember.id, db);
  }, [activeMember.id, db]);

  const effectiveNowMs = useMemo(() => {
    void tick;
    return service.getEffectiveNowMs(db);
  }, [db, tick]);

  const clockOffsetHours = Math.round((db.clockOffsetMs || 0) / (60 * 60 * 1000));

  const notifications = useMemo(() => {
    return db.notifications.filter(
      (n) => n.memberId === activeMember.id || n.memberId === 'all'
    );
  }, [db.notifications, activeMember.id]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const switchMember = useCallback(
    (memberId: string) => {
      const res = service.switchActiveMember(memberId);
      if (res.success && res.data) {
        setDb(res.data);
        const nextMember = res.data.members.find((m) => m.id === memberId);
        if (nextMember) {
          notifyToast({
            type: 'info',
            title: `Switched to ${nextMember.name}`,
            message: `Current balance: ${service.getMemberBalance(nextMember.id, res.data)} credits`,
          });
        }
      }
    },
    [notifyToast]
  );

  const bookSlot = useCallback(
    (offerId: string, slotId: string) => {
      const res = service.createBooking(activeMember.id, offerId, slotId);
      if (res.success && res.data) {
        setDb(res.data.db);
        notifyToast({
          type: 'success',
          title: 'Booking confirmed successfully!',
          message: `${res.data.booking.id} · Credits deducted from your wallet.`,
        });
      } else {
        notifyToast({
          type: 'error',
          title: 'Booking rejected',
          message: res.error || 'Unable to complete booking.',
        });
      }
      return res;
    },
    [activeMember.id, notifyToast]
  );

  const cancelSession = useCallback(
    (bookingId: string) => {
      const res = service.cancelBooking(bookingId);
      if (res.success && res.data) {
        setDb(res.data.db);
        notifyToast({
          type: 'success',
          title: 'Session cancelled successfully.',
          message: `Refund credited to your wallet (+${res.data.refundAmount} credit${res.data.refundAmount === 1 ? '' : 's'}).`,
        });
      } else {
        notifyToast({
          type: 'error',
          title: 'Cancellation failed',
          message: res.error || 'Unable to cancel session.',
        });
      }
      return res;
    },
    [notifyToast]
  );

  const completeMentorSession = useCallback(
    (bookingId: string) => {
      const res = service.completeSession(bookingId);
      if (res.success && res.data) {
        setDb(res.data.db);
        notifyToast({
          type: 'success',
          title: 'Session completed successfully.',
          message: `+${res.data.earnedCredits} credits added to your wallet.`,
        });
      } else {
        notifyToast({
          type: 'error',
          title: 'Cannot complete session',
          message: res.error || 'Unable to complete session.',
        });
      }
      return res;
    },
    [notifyToast]
  );

  const publishOffer = useCallback(
    (input: CreateOfferInput) => {
      const res = service.createOffer(activeMember.id, input);
      if (res.success && res.data) {
        setDb(res.data.db);
        notifyToast({
          type: 'success',
          title: 'Skill offer created successfully.',
          message: `"${res.data.offer.title}" is now live in the marketplace.`,
        });
      } else {
        notifyToast({
          type: 'error',
          title: 'Invalid offer details',
          message: res.error || 'Unable to create offer.',
        });
      }
      return res;
    },
    [activeMember.id, notifyToast]
  );

  const rateSession = useCallback(
    (bookingId: string, rating: number) => {
      const res = service.submitRating(bookingId, rating);
      if (res.success && res.data) {
        setDb(res.data.db);
        notifyToast({
          type: 'success',
          title: 'Rating submitted successfully.',
          message: `Thank you for rating ${rating} star${rating === 1 ? '' : 's'}.`,
        });
      } else {
        notifyToast({
          type: 'error',
          title: 'Rating failed',
          message: res.error || 'Unable to submit rating.',
        });
      }
      return res;
    },
    [notifyToast]
  );

  const resetAllDemoData = useCallback(() => {
    const fresh = service.resetDemoData();
    setDb(fresh);
    notifyToast({
      type: 'info',
      title: 'Demo data restored',
      message: 'All members, 10-credit wallets, offers, and slots have been reset.',
    });
  }, [notifyToast]);

  const markNotificationsRead = useCallback(() => {
    const updated = service.markAllNotificationsRead(activeMember.id);
    setDb(updated);
  }, [activeMember.id]);

  const shiftDemoClock = useCallback(
    (addHours: number) => {
      const nextOffset = (db.clockOffsetMs || 0) + addHours * 60 * 60 * 1000;
      const updated = service.setClockOffset(nextOffset);
      setDb(updated);
      notifyToast({
        type: 'info',
        title: 'Demo clock updated',
        message: `Simulated time shifted ${addHours >= 0 ? '+' : ''}${addHours}h (total offset: ${Math.round(nextOffset / 3600000)}h).`,
      });
    },
    [db.clockOffsetMs, notifyToast]
  );

  const resetDemoClock = useCallback(() => {
    const updated = service.setClockOffset(0);
    setDb(updated);
    notifyToast({
      type: 'info',
      title: 'Demo clock reset',
      message: 'Using live real-world system time.',
    });
  }, [notifyToast]);

  const toastContextValue = useMemo<ToastContextValue>(
    () => ({ toasts, dismissToast, notifyToast }),
    [toasts, dismissToast, notifyToast]
  );

  const value = useMemo<SkillSwapContextValue>(
    () => ({
      db,
      memberMap,
      activeMember,
      activeBalance,
      effectiveNowMs,
      clockOffsetHours,
      notifications,
      unreadCount,
      theme,
      setTheme,
      toggleTheme,
      notifyToast,
      switchMember,
      bookSlot,
      cancelSession,
      completeMentorSession,
      publishOffer,
      rateSession,
      resetAllDemoData,
      markNotificationsRead,
      shiftDemoClock,
      resetDemoClock,
    }),
    [
      db,
      memberMap,
      activeMember,
      activeBalance,
      effectiveNowMs,
      clockOffsetHours,
      notifications,
      unreadCount,
      theme,
      setTheme,
      toggleTheme,
      notifyToast,
      switchMember,
      bookSlot,
      cancelSession,
      completeMentorSession,
      publishOffer,
      rateSession,
      resetAllDemoData,
      markNotificationsRead,
      shiftDemoClock,
      resetDemoClock,
    ]
  );

  return (
    <ToastContext.Provider value={toastContextValue}>
      <SkillSwapContext.Provider value={value}>{children}</SkillSwapContext.Provider>
    </ToastContext.Provider>
  );
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) {
    throw new Error('useSkillSwap must be used within SkillSwapProvider');
  }
  return ctx;
}

export function useToasts(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToasts must be used within SkillSwapProvider');
  }
  return ctx;
}
