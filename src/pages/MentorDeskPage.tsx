import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Star,
  Trash2,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES } from '../data/initialData';
import { getMentorBookings } from '../services/skillSwapService';
import { BookingStatus, SessionDuration, SkillCategory, SkillLevel } from '../types';
import { formatDateShort, formatRelativeWindow, formatTimeRange } from '../utils/formatters';

function toLocalInputValue(ms: number): string {
  const date = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export const MentorDeskPage: React.FC = () => {
  const {
    db,
    activeMember,
    effectiveNowMs,
    publishOffer,
    completeMentorSession,
    notifyToast,
  } = useSkillSwap();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory | ''>('Programming');
  const [level, setLevel] = useState<SkillLevel | ''>('Beginner');
  const [duration, setDuration] = useState<SessionDuration>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  const [slotInput, setSlotInput] = useState<string>(() =>
    toLocalInputValue(Date.now() + 24 * 60 * 60 * 1000)
  );
  const [slotTimes, setSlotTimes] = useState<string[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [bookingFilter, setBookingFilter] = useState<'All' | BookingStatus>('All');

  const myOffers = useMemo(
    () => db.offers.filter((o) => o.mentorId === activeMember.id),
    [db.offers, activeMember.id]
  );

  const mentorBookings = useMemo(
    () => getMentorBookings(activeMember.id, db),
    [activeMember.id, db]
  );

  const readyToComplete = useMemo(
    () =>
      mentorBookings.filter(
        (b) => b.status === 'Booked' && effectiveNowMs >= new Date(b.startTime).getTime()
      ),
    [mentorBookings, effectiveNowMs]
  );

  const filteredBookings = useMemo(() => {
    if (bookingFilter === 'All') return mentorBookings;
    return mentorBookings.filter((b) => b.status === bookingFilter);
  }, [mentorBookings, bookingFilter]);

  const handleAddSlot = (isoCandidate?: string) => {
    setFormError(null);
    const rawValue = isoCandidate ?? slotInput;
    if (!rawValue) {
      setFormError('Select a date and time before adding a slot.');
      return;
    }
    const parsedMs = new Date(rawValue).getTime();
    if (Number.isNaN(parsedMs)) {
      setFormError('Invalid date and time format.');
      return;
    }
    if (parsedMs <= effectiveNowMs) {
      setFormError('Past time slots are not allowed. Choose a future date and time.');
      return;
    }
    const canonicalIso = new Date(parsedMs).toISOString();
    if (slotTimes.some((existing) => new Date(existing).getTime() === parsedMs)) {
      setFormError('Duplicate time slots are not allowed.');
      return;
    }
    setSlotTimes((prev) =>
      [...prev, canonicalIso].sort((a, b) => new Date(a).getTime() - new Date(b).getTime())
    );
  };

  const handleQuickAddOffset = (hoursOffset: number) => {
    const rounded = Math.ceil((effectiveNowMs + hoursOffset * 60 * 60 * 1000) / 60000) * 60000;
    handleAddSlot(new Date(rounded).toISOString());
  };

  const handleRemoveSlot = (iso: string) => {
    setSlotTimes((prev) => prev.filter((s) => s !== iso));
  };

  const handleSubmitOffer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      const err = 'Skill title cannot be empty.';
      setFormError(err);
      notifyToast({ type: 'error', title: 'Validation error', message: err });
      return;
    }
    if (!description.trim()) {
      const err = 'Description cannot be empty.';
      setFormError(err);
      notifyToast({ type: 'error', title: 'Validation error', message: err });
      return;
    }
    if (!category) {
      const err = 'Please select a category.';
      setFormError(err);
      notifyToast({ type: 'error', title: 'Validation error', message: err });
      return;
    }
    if (!level) {
      const err = 'Please select a skill level.';
      setFormError(err);
      notifyToast({ type: 'error', title: 'Validation error', message: err });
      return;
    }
    if (slotTimes.length === 0) {
      const err = 'Please add at least one available time slot.';
      setFormError(err);
      notifyToast({ type: 'error', title: 'Validation error', message: err });
      return;
    }

    const res = publishOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slotStartTimes: slotTimes,
    });

    if (res.success) {
      setTitle('');
      setDescription('');
      setSlotTimes([]);
      setFormError(null);
    } else {
      setFormError(res.error || 'Failed to publish skill offer.');
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
          Mentor Desk
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Publish new skill offers for {activeMember.name}, manage learner bookings, and release earned credits upon session completion.
        </p>
      </div>

      {/* Ready-to-Complete Callout Banner if any booked session has started */}
      {readyToComplete.length > 0 && (
        <div
          style={{
            backgroundColor: 'var(--tone-mint-bg)',
            borderColor: 'var(--tone-mint-border)',
          }}
          className="flex flex-col justify-between gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center"
        >
          <div>
            <p className="text-xs font-bold text-[var(--text-primary)]">
              {readyToComplete.length} started session{readyToComplete.length === 1 ? '' : 's'} ready to complete
            </p>
            <p style={{ color: 'var(--tone-mint-text)' }} className="mt-0.5 text-xs">
              Mark "{readyToComplete[0].skillTitle}" with {readyToComplete[0].learnerName} completed to receive +{readyToComplete[0].creditCost} credits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => completeMentorSession(readyToComplete[0].id)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--btn-primary-bg)] px-4 py-2 text-xs font-semibold text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Complete &amp; Earn +{readyToComplete[0].creditCost} cr
          </button>
        </div>
      )}

      {/* Grid: Part A (Create Offer) + My Published Offers */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* PART A: CREATE SKILL OFFER */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-7">
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor: 'var(--tone-lavender-bg)',
                color: 'var(--tone-lavender-text)',
              }}
              className="flex h-9 w-9 items-center justify-center rounded-xl"
            >
              <CalendarPlus className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                Create Skill Offer
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                Published offers appear immediately in the Skill Marketplace.
              </p>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              style={{
                backgroundColor: 'var(--tone-pink-bg)',
                borderColor: 'var(--tone-pink-border)',
                color: 'var(--tone-pink-text)',
              }}
              className="mt-4 flex items-start gap-2 rounded-xl border p-3.5 text-xs"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmitOffer} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="offer-title"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Skill Title
              </label>
              <input
                id="offer-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., TypeScript Generics Workshop"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="offer-description"
                className="block text-xs font-semibold text-[var(--text-primary)]"
              >
                Session Description
              </label>
              <textarea
                id="offer-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what learners will practice and accomplish during the session..."
                className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="offer-category"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Category
                </label>
                <select
                  id="offer-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as SkillCategory)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="offer-level"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Skill Level
                </label>
                <select
                  id="offer-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <span className="block text-xs font-semibold text-[var(--text-primary)]">
                  Duration
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {([30, 60] as SessionDuration[]).map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setDuration(mins)}
                      className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        duration === mins
                          ? 'border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {mins} minutes
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="offer-cost"
                  className="block text-xs font-semibold text-[var(--text-primary)]"
                >
                  Credit Cost (1–5)
                </label>
                <select
                  id="offer-cost"
                  value={creditCost}
                  onChange={(e) => setCreditCost(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3.5 py-2.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
                >
                  {[1, 2, 3, 4, 5].map((c) => (
                    <option key={c} value={c}>
                      {c} credit{c === 1 ? '' : 's'}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Time Slots Builder */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/60 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  Available Future Time Slots ({slotTimes.length})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: '+1h', hrs: 1 },
                    { label: '+5h', hrs: 5 },
                    { label: '+24h', hrs: 24 },
                    { label: '+3d', hrs: 72 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      title={`Add slot ${preset.label} from now`}
                      onClick={() => handleQuickAddOffset(preset.hrs)}
                      style={{
                        backgroundColor: 'var(--tone-lavender-bg)',
                        borderColor: 'var(--tone-lavender-border)',
                        color: 'var(--tone-lavender-text)',
                      }}
                      className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-opacity hover:opacity-85"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="datetime-local"
                  value={slotInput}
                  onChange={(e) => setSlotInput(e.target.value)}
                  aria-label="Pick slot date and time"
                  className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleAddSlot()}
                  style={{
                    backgroundColor: 'var(--tone-lavender-bg)',
                    borderColor: 'var(--tone-lavender-border)',
                    color: 'var(--tone-lavender-text)',
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Slot
                </button>
              </div>

              {slotTimes.length > 0 && (
                <ul className="mt-3 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
                  {slotTimes.map((iso) => {
                    const endIso = new Date(
                      new Date(iso).getTime() + duration * 60 * 1000
                    ).toISOString();
                    return (
                      <li
                        key={iso}
                        className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <span className="flex items-center gap-2 font-mono tabular-nums text-[var(--text-primary)]">
                          <Calendar className="h-3.5 w-3.5 text-[var(--tone-lavender-text)]" />
                          {formatDateShort(iso)} · {formatTimeRange(iso, endIso)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSlot(iso)}
                          aria-label="Remove slot"
                          className="rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--tone-pink-bg)] hover:text-[var(--tone-pink-text)]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full rounded-xl bg-[var(--btn-primary-bg)] px-5 py-2.5 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] sm:w-auto"
              >
                Publish Skill Offer
              </button>
            </div>
          </form>
        </section>

        {/* MY PUBLISHED OFFERS */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Your Published Offers
            </h3>
            <span
              style={{
                backgroundColor: 'var(--tone-blue-bg)',
                color: 'var(--tone-blue-text)',
              }}
              className="rounded-lg px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums"
            >
              {myOffers.length} offer{myOffers.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {myOffers.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No created offers"
                description="Use the form on the left to publish your first skill offer and start earning time credits."
              />
            ) : (
              myOffers.map((offer) => {
                const openCount = offer.slots.filter((s) => !s.isBooked).length;
                return (
                  <div
                    key={offer.id}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/55 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                      <span>
                        {offer.category} · {offer.level} · {offer.duration}m
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-[var(--tone-lavender-text)]">
                        {offer.creditCost} cr
                      </span>
                    </div>
                    <h4 className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                      {offer.title}
                    </h4>
                    <div className="mt-2.5 flex items-center justify-between text-xs">
                      <span
                        style={{
                          color: openCount === 0 ? 'var(--tone-pink-text)' : 'var(--tone-mint-text)',
                        }}
                        className="font-medium tabular-nums"
                      >
                        {openCount} / {offer.slots.length} slots open
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums text-[var(--text-secondary)]">
                        <Star
                          style={{ fill: 'var(--star-color)', color: 'var(--star-color)' }}
                          className="h-3.5 w-3.5"
                        />
                        {offer.ratingCount > 0
                          ? `${offer.averageRating.toFixed(1)} (${offer.ratingCount})`
                          : 'New'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* PART B & C: MANAGE BOOKINGS & COMPLETE SESSION */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Incoming Learner Bookings
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Sorted chronologically by start time. Credits are awarded only after marking a started session Completed.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter incoming mentor bookings"
            className="inline-flex items-center gap-1 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
          >
            {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={bookingFilter === tab}
                onClick={() => setBookingFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  bookingFilter === tab
                    ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {filteredBookings.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No mentor bookings found"
            description="When other members book your skill offers, their sessions will appear here for you to track and complete."
          />
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)]/75 text-[var(--text-secondary)]">
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Booking ID</th>
                    <th className="px-4 py-3.5 font-semibold">Skill</th>
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Learner</th>
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Date</th>
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Time</th>
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Duration</th>
                    <th className="px-4 py-3.5 text-right font-semibold whitespace-nowrap">
                      To Earn
                    </th>
                    <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Status</th>
                    <th className="px-4 py-3.5 text-right font-semibold whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredBookings.map((booking) => {
                    const hasStarted = effectiveNowMs >= new Date(booking.startTime).getTime();
                    const isBooked = booking.status === 'Booked';
                    const isCompleted = booking.status === 'Completed';

                    return (
                      <tr
                        key={booking.id}
                        className="transition-colors hover:bg-[var(--bg-subtle)]/45"
                      >
                        <td className="px-4 py-3.5 font-mono text-[11px] font-semibold text-[var(--tone-lavender-text)] whitespace-nowrap">
                          {booking.id}
                        </td>
                        <td className="min-w-[160px] px-4 py-3.5 font-semibold text-[var(--text-primary)]">
                          {booking.skillTitle}
                        </td>
                        <td className="px-4 py-3.5 text-[var(--text-secondary)] whitespace-nowrap">
                          {booking.learnerName}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                          {formatDateShort(booking.startTime)}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                          {formatTimeRange(booking.startTime, booking.endTime)}
                          {isBooked && (
                            <span className="ml-2 text-[10px] opacity-80">
                              ({formatRelativeWindow(booking.startTime, effectiveNowMs)})
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                          {booking.duration}m
                        </td>
                        <td
                          style={{ color: 'var(--tone-mint-text)' }}
                          className="px-4 py-3.5 text-right font-mono font-bold tabular-nums whitespace-nowrap"
                        >
                          +{booking.creditCost} cr
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span
                            style={{
                              color: isCompleted
                                ? 'var(--tone-mint-text)'
                                : isBooked
                                ? 'var(--tone-blue-text)'
                                : 'var(--tone-pink-text)',
                            }}
                            className="font-semibold"
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          {isBooked ? (
                            <button
                              type="button"
                              onClick={() => completeMentorSession(booking.id)}
                              style={
                                hasStarted
                                  ? {
                                      backgroundColor: 'var(--tone-mint-bg)',
                                      borderColor: 'var(--tone-mint-border)',
                                      color: 'var(--tone-mint-text)',
                                    }
                                  : undefined
                              }
                              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                hasStarted
                                  ? 'hover:opacity-90'
                                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                              }`}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Complete Session
                            </button>
                          ) : (
                            <span className="text-[11px] text-[var(--text-muted)]">
                              {isCompleted ? 'Credited' : 'Cancelled'}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
