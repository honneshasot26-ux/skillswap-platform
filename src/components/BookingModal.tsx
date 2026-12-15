import React, { useEffect, useState } from 'react';
import { AlertCircle, Calendar, CheckCircle2, Clock, Star, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { validateBooking } from '../services/skillSwapService';
import { SkillOffer, TimeSlot } from '../types';
import { formatDateShort, formatRelativeWindow, formatTimeRange } from '../utils/formatters';
import { CATEGORY_THEME_MAP } from '../utils/themeHelpers';
import { MemberAvatar } from './MemberAvatar';

interface BookingModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ offer, onClose }) => {
  const { db, memberMap, activeMember, activeBalance, effectiveNowMs, bookSlot } = useSkillSwap();
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookedDone, setBookedDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  // Pre-select earliest open future slot for instant 2-click booking
  useEffect(() => {
    if (!offer) return;
    const live = db.offers.find((o) => o.id === offer.id) || offer;
    const firstAvailable = [...live.slots]
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .find((s) => !s.isBooked && new Date(s.startTime).getTime() > effectiveNowMs);
    setSelectedSlot(firstAvailable ?? null);
    setBookedDone(false);
    setErrorMsg(null);
    setConfirmedBookingId(null);
  }, [offer?.id]); // intentionally reset only when opening a different offer

  useEffect(() => {
    if (!offer) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [offer, onClose]);

  if (!offer) return null;

  const liveOffer = db.offers.find((o) => o.id === offer.id) || offer;
  const mentor = memberMap.get(liveOffer.mentorId);
  const openSlots = liveOffer.slots.filter((s) => !s.isBooked);
  const isFullyBooked = openSlots.length === 0;
  const isOwnOffer = liveOffer.mentorId === activeMember.id;
  const catStyle = CATEGORY_THEME_MAP[liveOffer.category];

  const sortedSlots = [...liveOffer.slots].sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const handleConfirmBooking = () => {
    setErrorMsg(null);
    if (isOwnOffer) {
      setErrorMsg('You cannot book your own offer.');
      return;
    }
    if (isFullyBooked) {
      setErrorMsg('This offer is fully booked.');
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Please select an available time slot first.');
      return;
    }

    const validation = validateBooking(activeMember.id, liveOffer.id, selectedSlot.id, db);
    if (!validation.valid) {
      setErrorMsg(validation.error || 'Unable to book this slot.');
      return;
    }

    const res = bookSlot(liveOffer.id, selectedSlot.id);
    if (res.success && res.data) {
      setConfirmedBookingId(res.data.booking.id);
      setBookedDone(true);
      setErrorMsg(null);
    } else {
      setErrorMsg(res.error || 'Booking rejected.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)]">
        {/* Header */}
        <div
          style={{ backgroundColor: 'var(--bg-panel-tint)' }}
          className="flex items-start justify-between gap-4 border-b border-[var(--border-subtle)] px-6 py-5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
              <span
                style={{
                  backgroundColor: catStyle.bgVar,
                  borderColor: catStyle.borderVar,
                  color: catStyle.textVar,
                }}
                className="rounded-lg border px-2 py-0.5 text-[11px] font-semibold"
              >
                {liveOffer.category}
              </span>
              <span>{liveOffer.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{liveOffer.duration} minutes</span>
              {isFullyBooked && (
                <>
                  <span aria-hidden="true">·</span>
                  <span
                    style={{
                      backgroundColor: 'var(--tone-pink-bg)',
                      color: 'var(--tone-pink-text)',
                    }}
                    className="rounded-lg px-2 py-0.5 text-[11px] font-bold"
                  >
                    FULLY BOOKED
                  </span>
                </>
              )}
            </div>
            <h2
              id="booking-modal-title"
              className="mt-1.5 font-display text-xl font-bold text-[var(--text-primary)]"
            >
              {liveOffer.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-xl p-1.5 text-[var(--text-muted)] transition-colors duration-100 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-6 py-5">
          {bookedDone && selectedSlot ? (
            <div className="py-4 text-center">
              <div
                style={{
                  backgroundColor: 'var(--tone-mint-bg)',
                  color: 'var(--tone-mint-text)',
                }}
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl"
              >
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold text-[var(--text-primary)]">
                Booking Confirmed
              </h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Reference ID:{' '}
                <span className="rounded-md bg-[var(--tone-lavender-bg)] px-2 py-0.5 font-mono font-semibold text-[var(--tone-lavender-text)]">
                  {confirmedBookingId}
                </span>
              </p>

              <dl
                style={{ backgroundColor: 'var(--bg-panel-tint)' }}
                className="mx-auto mt-5 max-w-md divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] px-4 py-2 text-left text-xs"
              >
                <div className="flex justify-between py-2.5">
                  <dt className="text-[var(--text-secondary)]">Mentor</dt>
                  <dd className="font-semibold text-[var(--text-primary)]">
                    {liveOffer.mentorName}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[var(--text-secondary)]">Scheduled Date</dt>
                  <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                    {formatDateShort(selectedSlot.startTime)}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[var(--text-secondary)]">Time</dt>
                  <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                    {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[var(--text-secondary)]">Credits Deducted</dt>
                  <dd
                    style={{ color: 'var(--tone-pink-text)' }}
                    className="font-mono font-semibold tabular-nums"
                  >
                    -{liveOffer.creditCost} credits
                  </dd>
                </div>
                <div className="flex justify-between py-2.5">
                  <dt className="text-[var(--text-secondary)]">Remaining Balance</dt>
                  <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                    {activeBalance} credits
                  </dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={onClose}
                className="mt-6 rounded-xl bg-[var(--btn-primary-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)]"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              <div
                style={{ backgroundColor: 'var(--bg-panel-tint)' }}
                className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <MemberAvatar
                    name={liveOffer.mentorName}
                    initials={mentor?.initials || liveOffer.mentorName.slice(0, 2).toUpperCase()}
                    avatarUrl={mentor?.avatarUrl}
                    size="md"
                  />
                  <div>
                    <div className="text-sm font-semibold text-[var(--text-primary)]">
                      {liveOffer.mentorName}
                      {isOwnOffer ? ' (Your Offer)' : ''}
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {mentor?.role || 'Peer Mentor'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1 tabular-nums text-[var(--text-primary)]">
                    <Star
                      style={{ fill: 'var(--star-color)', color: 'var(--star-color)' }}
                      className="h-3.5 w-3.5"
                    />
                    <span className="font-semibold">
                      {liveOffer.ratingCount > 0 ? liveOffer.averageRating.toFixed(1) : 'New'}
                    </span>
                    <span className="text-[var(--text-muted)]">({liveOffer.ratingCount})</span>
                  </div>
                  <div className="rounded-lg border border-[var(--tone-lavender-border)] bg-[var(--tone-lavender-bg)] px-2.5 py-1 font-mono font-bold tabular-nums text-[var(--tone-lavender-text)]">
                    {liveOffer.creditCost} credit{liveOffer.creditCost === 1 ? '' : 's'}
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                {liveOffer.description}
              </p>

              {mentor?.bio && (
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-muted)]">
                  <span className="font-semibold text-[var(--text-primary)]">About mentor:</span>{' '}
                  {mentor.bio}
                </p>
              )}

              {(errorMsg || isOwnOffer || isFullyBooked) && (
                <div
                  role="alert"
                  style={{
                    backgroundColor: 'var(--tone-pink-bg)',
                    borderColor: 'var(--tone-pink-border)',
                    color: 'var(--tone-pink-text)',
                  }}
                  className="mt-4 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {errorMsg ||
                      (isOwnOffer
                        ? 'You cannot book your own offer. Switch to another member to test booking this skill.'
                        : 'This offer is fully booked. No available slots remain.')}
                  </span>
                </div>
              )}

              <div className="mt-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
                    Available Time Slots ({openSlots.length} open)
                  </h3>
                  <span className="text-[11px] tabular-nums text-[var(--text-secondary)]">
                    Wallet: {activeBalance} cr
                    {!isOwnOffer && !isFullyBooked && activeBalance >= liveOffer.creditCost
                      ? ` → ${activeBalance - liveOffer.creditCost} cr after`
                      : ''}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {sortedSlots.map((slot) => {
                    const isSelected = selectedSlot?.id === slot.id;
                    const isPast = new Date(slot.startTime).getTime() <= effectiveNowMs;
                    const isSlotOccupied = slot.isBooked;

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => {
                          setSelectedSlot(slot);
                          if (isSlotOccupied) {
                            setErrorMsg('This slot is no longer available.');
                          } else if (isPast) {
                            setErrorMsg('This session is in the past.');
                          } else {
                            setErrorMsg(null);
                          }
                        }}
                        style={
                          isSelected && !isSlotOccupied
                            ? {
                                backgroundColor: 'var(--tone-lavender-bg)',
                                borderColor: 'var(--tone-lavender-border)',
                              }
                            : undefined
                        }
                        className={`flex flex-col rounded-xl border p-3 text-left transition-colors duration-100 ${
                          isSlotOccupied
                            ? 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/70 text-[var(--text-muted)]'
                            : isSelected
                            ? 'ring-1 ring-[var(--focus-ring)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-panel-tint)]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                            <Calendar className="h-3.5 w-3.5 text-[var(--tone-lavender-text)]" />
                            {formatDateShort(slot.startTime)}
                          </span>
                          <span className="text-[11px] font-medium tabular-nums text-[var(--text-secondary)]">
                            {isSlotOccupied
                              ? 'Occupied'
                              : isPast
                              ? 'Past'
                              : formatRelativeWindow(slot.startTime, effectiveNowMs)}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-1.5 font-mono text-xs tabular-nums text-[var(--text-secondary)]">
                          <Clock className="h-3 w-3 text-[var(--text-muted)]" />
                          {formatTimeRange(slot.startTime, slot.endTime)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instant Booking Summary Strip (eliminates extra step) */}
              {!isFullyBooked && !isOwnOffer && selectedSlot && (
                <div
                  style={{
                    backgroundColor: 'var(--tone-blue-bg)',
                    borderColor: 'var(--tone-blue-border)',
                    color: 'var(--tone-blue-text)',
                  }}
                  className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs"
                >
                  <span>
                    Selected:{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {formatDateShort(selectedSlot.startTime)} ·{' '}
                      {formatTimeRange(selectedSlot.startTime, selectedSlot.endTime)}
                    </strong>
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    Held until completed
                  </span>
                </div>
              )}

              <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors duration-100 hover:bg-[var(--bg-subtle)]"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={isFullyBooked || isOwnOffer}
                  onClick={handleConfirmBooking}
                  className="rounded-xl bg-[var(--btn-primary-bg)] px-5 py-2 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors duration-100 hover:bg-[var(--btn-primary-hover)] disabled:cursor-not-allowed disabled:bg-[var(--bg-subtle)] disabled:text-[var(--text-muted)]"
                >
                  {isFullyBooked
                    ? 'Fully Booked'
                    : isOwnOffer
                    ? 'Cannot Book Own Offer'
                    : `Confirm & Pay ${liveOffer.creditCost} Credit${liveOffer.creditCost === 1 ? '' : 's'}`}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
