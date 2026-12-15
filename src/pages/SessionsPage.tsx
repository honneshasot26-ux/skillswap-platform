import React, { useMemo, useState } from 'react';
import { Calendar, CalendarCheck, CheckCircle2, Clock, List, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { RatingModal } from '../components/RatingModal';
import { SessionCard } from '../components/SessionCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getLearnerSessions } from '../services/skillSwapService';
import { Booking } from '../types';
import { formatDateShort, formatTimeRange } from '../utils/formatters';

type SessionTab = 'All' | 'Upcoming' | 'Completed' | 'Cancelled';

export const SessionsPage: React.FC = () => {
  const { db, activeMember, effectiveNowMs, cancelSession, rateSession } = useSkillSwap();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<SessionTab>('All');
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [cancelTarget, setCancelTarget] = useState<{ session: Booking; refund: number } | null>(
    null
  );
  const [ratingTarget, setRatingTarget] = useState<Booking | null>(null);

  const allSessions = useMemo(
    () => getLearnerSessions(activeMember.id, db),
    [activeMember.id, db]
  );

  const counts = useMemo(() => {
    return {
      All: allSessions.length,
      Upcoming: allSessions.filter((s) => s.status === 'Booked').length,
      Completed: allSessions.filter((s) => s.status === 'Completed').length,
      Cancelled: allSessions.filter((s) => s.status === 'Cancelled').length,
    };
  }, [allSessions]);

  const filteredSessions = useMemo(() => {
    switch (activeTab) {
      case 'Upcoming':
        return allSessions.filter((s) => s.status === 'Booked');
      case 'Completed':
        return allSessions.filter((s) => s.status === 'Completed');
      case 'Cancelled':
        return allSessions.filter((s) => s.status === 'Cancelled');
      default:
        return allSessions;
    }
  }, [allSessions, activeTab]);

  const upcomingGroupedByDay = useMemo(() => {
    const upcoming = allSessions
      .filter((s) => s.status === 'Booked')
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    const groups = new Map<string, Booking[]>();
    upcoming.forEach((s) => {
      const day = formatDateShort(s.startTime);
      groups.set(day, [...(groups.get(day) ?? []), s]);
    });
    return Array.from(groups.entries());
  }, [allSessions]);

  const emptyConfig = useMemo(() => {
    if (activeTab === 'Upcoming') {
      return {
        icon: CalendarCheck,
        title: 'No upcoming sessions',
        description:
          'You have no active bookings scheduled. Explore the Skill Marketplace to reserve a 1-on-1 peer session.',
      };
    }
    if (activeTab === 'Completed') {
      return {
        icon: CheckCircle2,
        title: 'No completed sessions',
        description:
          'Sessions appear here after your mentor marks them completed, unlocking star ratings.',
      };
    }
    if (activeTab === 'Cancelled') {
      return {
        icon: XCircle,
        title: 'No cancelled sessions',
        description: 'Any sessions you cancel will appear here along with their refund details.',
      };
    }
    return {
      icon: CalendarCheck,
      title: 'No sessions booked yet',
      description:
        'Book your first peer learning session from the marketplace. You can hold up to 3 active bookings at once.',
    };
  }, [activeTab]);

  const TABS: SessionTab[] = ['All', 'Upcoming', 'Completed', 'Cancelled'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            My Learning Sessions
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Manage upcoming bookings, verify cancellation refund windows, and rate completed mentoring sessions.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'list'
                ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            Sessions List
          </button>
          <button
            type="button"
            onClick={() => setViewMode('calendar')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              viewMode === 'calendar'
                ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-sm'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Upcoming Calendar
          </button>
        </div>
      </div>

      {/* Refund Policy Info Strip */}
      <div
        style={{
          backgroundColor: 'var(--tone-blue-bg)',
          borderColor: 'var(--tone-blue-border)',
          color: 'var(--tone-blue-text)',
        }}
        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs"
      >
        <span>
          <strong className="font-semibold">Refund policy:</strong> 100% refund if cancelled &ge; 2 hours before start · 50% rounded down if cancelled &lt; 2 hours before start.
        </span>
        <span className="rounded-lg bg-[var(--bg-surface)] px-2.5 py-0.5 font-mono font-semibold tabular-nums text-[var(--text-primary)]">
          Active bookings: {counts.Upcoming} / 3
        </span>
      </div>

      {viewMode === 'calendar' ? (
        upcomingGroupedByDay.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No upcoming sessions on your calendar"
            description="Book a session from the marketplace to populate your upcoming schedule."
            actionLabel="Explore Marketplace"
            onAction={() => navigate('/marketplace')}
          />
        ) : (
          <div className="space-y-4">
            {upcomingGroupedByDay.map(([day, items]) => (
              <div
                key={day}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]"
              >
                <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {day}
                </h3>
                <div className="mt-3 divide-y divide-[var(--border-subtle)]">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {item.skillTitle}
                        </p>
                        <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                          {item.id} · Mentor: {item.mentorName}
                        </p>
                      </div>
                      <div
                        style={{
                          backgroundColor: 'var(--tone-lavender-bg)',
                          color: 'var(--tone-lavender-text)',
                        }}
                        className="flex items-center gap-2 rounded-lg px-2.5 py-1 font-mono text-xs font-medium tabular-nums"
                      >
                        <Clock className="h-3.5 w-3.5" />
                        {formatTimeRange(item.startTime, item.endTime)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <>
          <div
            role="tablist"
            aria-label="Session status filters"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{tab}</span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                    ({counts[tab]})
                  </span>
                </button>
              );
            })}
          </div>

          {filteredSessions.length === 0 ? (
            <EmptyState
              icon={emptyConfig.icon}
              title={emptyConfig.title}
              description={emptyConfig.description}
              actionLabel={
                activeTab === 'All' || activeTab === 'Upcoming'
                  ? 'Explore Marketplace'
                  : undefined
              }
              onAction={() => navigate('/marketplace')}
            />
          ) : (
            <div className="space-y-3">
              {filteredSessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  nowMs={effectiveNowMs}
                  onRequestCancel={(s, refund) => setCancelTarget({ session: s, refund })}
                  onRequestRate={(s) => setRatingTarget(s)}
                />
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        variant="danger"
        title="Cancel Booked Session?"
        description={
          cancelTarget
            ? `Are you sure you want to cancel "${cancelTarget.session.skillTitle}"? This will release the slot and credit your refund immediately.`
            : ''
        }
        details={
          cancelTarget
            ? [
                { label: 'Booking ID', value: cancelTarget.session.id },
                { label: 'Original Cost', value: `${cancelTarget.session.creditCost} credits` },
                {
                  label: 'Refund Policy Applied',
                  value:
                    cancelTarget.refund === cancelTarget.session.creditCost
                      ? '100% (>= 2h notice)'
                      : '50% floor (< 2h notice)',
                },
                { label: 'Refund Amount', value: `+${cancelTarget.refund} credits` },
              ]
            : undefined
        }
        confirmLabel="Confirm Cancellation"
        cancelLabel="Keep Session"
        onConfirm={() => {
          if (cancelTarget) {
            cancelSession(cancelTarget.session.id);
            setCancelTarget(null);
          }
        }}
        onCancel={() => setCancelTarget(null)}
      />

      <RatingModal
        session={ratingTarget}
        onClose={() => setRatingTarget(null)}
        onSubmit={(bookingId, rating) => {
          rateSession(bookingId, rating);
          setRatingTarget(null);
        }}
      />
    </div>
  );
};
