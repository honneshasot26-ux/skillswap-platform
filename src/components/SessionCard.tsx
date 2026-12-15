import React from 'react';
import { Calendar, Clock, Star, User } from 'lucide-react';
import { calculateRefund } from '../services/skillSwapService';
import { Booking } from '../types';
import { formatDateShort, formatRelativeWindow, formatTimeRange } from '../utils/formatters';

interface SessionCardProps {
  session: Booking;
  nowMs: number;
  onRequestCancel: (session: Booking, refundAmount: number) => void;
  onRequestRate: (session: Booking) => void;
}

export const SessionCard: React.FC<SessionCardProps> = React.memo(
  ({ session, nowMs, onRequestCancel, onRequestRate }) => {
    const isBooked = session.status === 'Booked';
    const isCompleted = session.status === 'Completed';
    const isCancelled = session.status === 'Cancelled';
    const projectedRefund = isBooked ? calculateRefund(session, nowMs) : 0;
    const canRate = isCompleted && session.rating === undefined;

    return (
      <article className="flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono font-semibold text-[var(--tone-lavender-text)]">
              {session.id}
            </span>
            <span aria-hidden="true">·</span>
            <span
              style={{
                backgroundColor: isBooked
                  ? 'var(--tone-blue-bg)'
                  : isCompleted
                  ? 'var(--tone-mint-bg)'
                  : 'var(--tone-pink-bg)',
                borderColor: isBooked
                  ? 'var(--tone-blue-border)'
                  : isCompleted
                  ? 'var(--tone-mint-border)'
                  : 'var(--tone-pink-border)',
                color: isBooked
                  ? 'var(--tone-blue-text)'
                  : isCompleted
                  ? 'var(--tone-mint-text)'
                  : 'var(--tone-pink-text)',
              }}
              className="rounded-md border px-2 py-0.5 text-[11px] font-semibold"
            >
              {session.status}
            </span>
          <span aria-hidden="true">·</span>
          <span>{session.category}</span>
          {isBooked && (
            <>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[var(--text-primary)]">
                {formatRelativeWindow(session.startTime, nowMs)}
              </span>
            </>
          )}
        </div>

        <h3 className="mt-1.5 font-display text-base font-bold text-[var(--text-primary)]">
          {session.skillTitle}
        </h3>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            Mentor:{' '}
            <strong className="font-semibold text-[var(--text-primary)]">
              {session.mentorName}
            </strong>
          </span>
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {formatDateShort(session.startTime)}
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
            <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            {formatTimeRange(session.startTime, session.endTime)} ({session.duration}m)
          </span>
        </div>

        {isCancelled && session.refundAmount !== undefined && (
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Cancelled · Refunded{' '}
            <span
              style={{ color: 'var(--tone-blue-text)' }}
              className="font-mono font-semibold tabular-nums"
            >
              +{session.refundAmount} credit{session.refundAmount === 1 ? '' : 's'}
            </span>
          </p>
        )}

        {isCompleted && session.rating !== undefined && (
          <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <span>Your rating:</span>
            <span className="inline-flex items-center gap-0.5 font-semibold">
              {Array.from({ length: session.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  style={{ fill: 'var(--star-color)', color: 'var(--star-color)' }}
                  className="h-3.5 w-3.5"
                />
              ))}
              <span className="ml-1 font-mono tabular-nums text-[var(--text-primary)]">
                {session.rating}/5
              </span>
            </span>
          </div>
        )}
      </div>

      <div className="flex shrink-0 flex-row items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
        <div className="text-left sm:text-right">
          <div className="font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
            {session.creditCost} credit{session.creditCost === 1 ? '' : 's'}
          </div>
          {isBooked && (
            <div className="text-[11px] tabular-nums text-[var(--text-muted)]">
              Refund if cancelled: +{projectedRefund} cr (
              {projectedRefund === session.creditCost ? '100%' : '50% floor'})
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isBooked && (
            <button
              type="button"
              onClick={() => onRequestCancel(session, projectedRefund)}
              style={{
                backgroundColor: 'var(--tone-pink-bg)',
                borderColor: 'var(--tone-pink-border)',
                color: 'var(--tone-pink-text)',
              }}
              className="rounded-xl border px-3.5 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
            >
              Cancel (+{projectedRefund} cr)
            </button>
          )}
          {canRate && (
            <button
              type="button"
              onClick={() => onRequestRate(session)}
              className="rounded-xl bg-[var(--btn-primary-bg)] px-3.5 py-2 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] whitespace-nowrap"
            >
              Rate Mentor
            </button>
          )}
        </div>
      </div>
      </article>
    );
  }
);
SessionCard.displayName = 'SessionCard';
