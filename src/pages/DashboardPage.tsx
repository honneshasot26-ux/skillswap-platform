import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Coins,
  ShieldCheck,
  Star,
  Store,
  Wallet,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BookingModal } from '../components/BookingModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { EmptyState } from '../components/EmptyState';
import { MemberAvatar } from '../components/MemberAvatar';
import { RatingModal } from '../components/RatingModal';
import { SkillOfferCard } from '../components/SkillOfferCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import {
  calculateRefund,
  getLearnerSessions,
  getMemberTransactions,
  getMentorBookings,
  getMentorLeaderboard,
  getRecommendedOffers,
} from '../services/skillSwapService';
import { Booking, SkillOffer } from '../types';
import { formatDateShort, formatDateTime, formatRelativeWindow, formatTimeRange } from '../utils/formatters';

export const DashboardPage: React.FC = () => {
  const {
    db,
    memberMap,
    activeMember,
    activeBalance,
    effectiveNowMs,
    theme,
    cancelSession,
    completeMentorSession,
    rateSession,
  } = useSkillSwap();
  const navigate = useNavigate();

  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);
  const [heroImgError, setHeroImgError] = useState(false);
  const [chartTab, setChartTab] = useState<'credits' | 'categories'>('credits');
  const [cancelTarget, setCancelTarget] = useState<{ session: Booking; refund: number } | null>(
    null
  );
  const [ratingTarget, setRatingTarget] = useState<Booking | null>(null);

  const learnerSessions = useMemo(
    () => getLearnerSessions(activeMember.id, db),
    [activeMember.id, db]
  );
  const mentorBookings = useMemo(
    () => getMentorBookings(activeMember.id, db),
    [activeMember.id, db]
  );
  const transactions = useMemo(
    () => getMemberTransactions(activeMember.id, db),
    [activeMember.id, db]
  );
  const recommendedOffers = useMemo(
    () => getRecommendedOffers(activeMember.id, db, 3),
    [activeMember.id, db]
  );
  const leaderboard = useMemo(() => getMentorLeaderboard(db), [db]);

  const upcomingLearner = useMemo(
    () =>
      learnerSessions
        .filter((s) => s.status === 'Booked')
        .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()),
    [learnerSessions]
  );

  const unratedCompleted = useMemo(
    () => learnerSessions.filter((s) => s.status === 'Completed' && s.rating === undefined),
    [learnerSessions]
  );

  const activeMentorBookings = useMemo(
    () => mentorBookings.filter((b) => b.status === 'Booked'),
    [mentorBookings]
  );

  const completedLearnerCount = learnerSessions.filter((s) => s.status === 'Completed').length;
  const completedMentorCount = mentorBookings.filter((s) => s.status === 'Completed').length;
  const skillsTaughtCount = db.offers.filter((o) => o.mentorId === activeMember.id).length;

  const totalEarned = transactions
    .filter((t) => t.type === 'Earning')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSpent = transactions
    .filter((t) => t.type === 'Booking')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalRefunded = transactions
    .filter((t) => t.type === 'Refund')
    .reduce((sum, t) => sum + t.amount, 0);

  const chartPalette =
    theme === 'pastel'
      ? ['#B8A5DF', '#8CC9A8', '#9BC1E4', '#E8A5B8', '#A996D6']
      : ['#B8AE9E', '#8CA891', '#C9A9A9', '#A69D8F', '#8CA891'];

  const creditFlowData = [
    { name: 'Initial', credits: activeMember.initialCredits, fill: chartPalette[0] },
    { name: 'Earned', credits: totalEarned, fill: chartPalette[1] },
    { name: 'Refunded', credits: totalRefunded, fill: chartPalette[2] },
    { name: 'Spent', credits: totalSpent, fill: chartPalette[3] },
  ];

  const categoryChartData = useMemo(() => {
    const counts = new Map<string, number>();
    db.offers.forEach((offer) => {
      counts.set(offer.category, (counts.get(offer.category) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([category, offers]) => ({ category, offers }))
      .sort((a, b) => b.offers - a.offers);
  }, [db.offers]);

  return (
    <div className="space-y-7">
      {/* HERO & ONE-CLICK ACTION BAR */}
      <section
        style={{ backgroundImage: 'var(--hero-gradient)' }}
        className="overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]"
      >
        <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
            <div>
              {/* Mandatory Official Roll Number Badge — Immediately Visible */}
              <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--tone-lavender-border)] bg-[var(--tone-lavender-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--tone-lavender-text)]">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span className="font-mono font-bold tracking-wider">
                  ROLL NUMBER: 2601030101
                </span>
              </div>

              <h2 className="mt-4 max-w-xl font-display text-2xl font-extrabold tracking-tight text-[var(--text-primary)] [text-wrap:balance] sm:text-3xl">
                Teach What You Know. Learn What You Love.
              </h2>

              <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Welcome back,{' '}
                <strong className="font-semibold text-[var(--text-primary)]">
                  {activeMember.name}
                </strong>
                . You have{' '}
                <strong className="font-mono font-bold text-[var(--text-primary)]">
                  {activeBalance} credits
                </strong>{' '}
                available to book 1-on-1 peer sessions or publish skills to earn more.
              </p>
            </div>

            {/* Integrated One-Click Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--btn-primary-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)] whitespace-nowrap"
              >
                <Store className="h-3.5 w-3.5" />
                Book a Skill
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/mentor"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--tone-peach-border)] bg-[var(--tone-peach-bg)] px-4 py-2.5 text-xs font-semibold text-[var(--tone-peach-text)] transition-opacity hover:opacity-90 whitespace-nowrap"
              >
                <Briefcase className="h-3.5 w-3.5" />
                Create Offer
              </Link>
              <Link
                to="/sessions"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] whitespace-nowrap"
              >
                <CalendarCheck className="h-3.5 w-3.5" />
                My Sessions ({upcomingLearner.length})
              </Link>
              <Link
                to="/wallet"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] whitespace-nowrap"
              >
                <Wallet className="h-3.5 w-3.5" />
                Ledger
              </Link>
            </div>
          </div>

          {/* Right Editorial Visual */}
          <div className="relative min-h-[190px] border-t border-[var(--border-subtle)] bg-[var(--bg-subtle)] lg:col-span-4 lg:min-h-[240px] lg:border-t-0 lg:border-l">
            {!heroImgError ? (
              <img
                src="/src/assets/images/hero_peer_exchange_1797325749269.jpg"
                alt="University peers collaborating in a SkillSwap mentoring session"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgError(true)}
                className="h-full w-full object-cover lg:h-full"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--tone-lavender-bg)] p-6 text-center text-[var(--tone-lavender-text)]">
                <BookOpen className="h-8 w-8" />
                <p className="mt-2 font-display text-sm font-semibold">SkillSwap Exchange</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
            <div className="absolute right-4 bottom-3.5 left-4 flex items-center justify-between text-xs text-white">
              <span className="font-medium">Peer Skill Network</span>
              <span className="rounded-lg bg-black/35 px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums backdrop-blur-sm">
                {db.offers.length} Active Offers
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 ESSENTIAL SUMMARY CARDS */}
      <section aria-label="Account summary">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <Link
            to="/wallet"
            style={{
              backgroundColor: 'var(--tone-lavender-bg)',
              borderColor: 'var(--tone-lavender-border)',
            }}
            className="group rounded-2xl border p-4 shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div
              style={{ color: 'var(--tone-lavender-text)' }}
              className="flex items-center justify-between text-xs font-semibold"
            >
              <span>Available Credits</span>
              <Coins className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {activeBalance}
            </p>
            <p style={{ color: 'var(--tone-lavender-text)' }} className="mt-1 text-[11px]">
              +{totalEarned} earned · {totalSpent} spent
            </p>
          </Link>

          <Link
            to="/sessions"
            style={{
              backgroundColor: 'var(--tone-blue-bg)',
              borderColor: 'var(--tone-blue-border)',
            }}
            className="group rounded-2xl border p-4 shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div
              style={{ color: 'var(--tone-blue-text)' }}
              className="flex items-center justify-between text-xs font-semibold"
            >
              <span>Upcoming Sessions</span>
              <CalendarCheck className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {upcomingLearner.length}
              <span className="ml-1 text-sm font-normal text-[var(--text-secondary)]">/ 3</span>
            </p>
            <p style={{ color: 'var(--tone-blue-text)' }} className="mt-1 text-[11px]">
              active learner limit
            </p>
          </Link>

          <Link
            to="/sessions"
            style={{
              backgroundColor: 'var(--tone-mint-bg)',
              borderColor: 'var(--tone-mint-border)',
            }}
            className="group rounded-2xl border p-4 shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div
              style={{ color: 'var(--tone-mint-text)' }}
              className="flex items-center justify-between text-xs font-semibold"
            >
              <span>Completed Sessions</span>
              <Award className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {completedLearnerCount + completedMentorCount}
            </p>
            <p style={{ color: 'var(--tone-mint-text)' }} className="mt-1 text-[11px]">
              {completedLearnerCount} learned · {completedMentorCount} taught
            </p>
          </Link>

          <Link
            to="/mentor"
            style={{
              backgroundColor: 'var(--tone-peach-bg)',
              borderColor: 'var(--tone-peach-border)',
            }}
            className="group rounded-2xl border p-4 shadow-[var(--shadow-card)] transition-transform duration-150 hover:-translate-y-0.5"
          >
            <div
              style={{ color: 'var(--tone-peach-text)' }}
              className="flex items-center justify-between text-xs font-semibold"
            >
              <span>Published Offers</span>
              <Briefcase className="h-4 w-4" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold tabular-nums text-[var(--text-primary)]">
              {skillsTaughtCount}
            </p>
            <p style={{ color: 'var(--tone-peach-text)' }} className="mt-1 text-[11px]">
              {activeMentorBookings.length} incoming booking{activeMentorBookings.length === 1 ? '' : 's'}
            </p>
          </Link>
        </div>
      </section>

      {/* ACTIONABLE WORKFLOW QUEUES: UP NEXT & MENTOR TASKS */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2" aria-label="Active workflows">
        {/* Left: Learner Schedule & Pending Ratings */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Up Next &amp; Pending Ratings
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Manage your next learning sessions or submit pending reviews in one click
              </p>
            </div>
            <Link
              to="/sessions"
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              All sessions &rarr;
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {unratedCompleted.slice(0, 2).map((session) => (
              <div
                key={session.id}
                style={{
                  backgroundColor: 'var(--tone-mint-bg)',
                  borderColor: 'var(--tone-mint-border)',
                }}
                className="flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    Rate completed session: {session.skillTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[var(--tone-mint-text)]">
                    Mentor: {session.mentorName} · {session.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRatingTarget(session)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--btn-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]"
                >
                  <Star className="h-3 w-3" />
                  Rate Mentor
                </button>
              </div>
            ))}

            {upcomingLearner.length === 0 && unratedCompleted.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No upcoming learning sessions"
                description="Pick a peer mentor from the marketplace to schedule your next 1-on-1 session."
                actionLabel="Browse Marketplace"
                onAction={() => navigate('/marketplace')}
              />
            ) : (
              upcomingLearner.slice(0, 2).map((session) => {
                const refund = calculateRefund(session, effectiveNowMs);
                return (
                  <div
                    key={session.id}
                    style={{ backgroundColor: 'var(--bg-panel-tint)' }}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {session.id}
                        </span>
                        <span>·</span>
                        <span className="font-medium text-[var(--tone-blue-text)]">
                          {formatRelativeWindow(session.startTime, effectiveNowMs)}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-[var(--text-primary)]">
                        {session.skillTitle}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)]">
                        <Clock className="h-3 w-3" />
                        {formatDateShort(session.startTime)} ·{' '}
                        {formatTimeRange(session.startTime, session.endTime)} with{' '}
                        {session.mentorName}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCancelTarget({ session, refund })}
                      style={{
                        backgroundColor: 'var(--tone-pink-bg)',
                        color: 'var(--tone-pink-text)',
                        borderColor: 'var(--tone-pink-border)',
                      }}
                      className="shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-opacity hover:opacity-90"
                    >
                      Cancel (+{refund} cr)
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Incoming Mentor Bookings Queue */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)]">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Mentor Action Queue
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                Complete started sessions to release earned credits into your wallet
              </p>
            </div>
            <Link
              to="/mentor"
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              Mentor desk &rarr;
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {activeMentorBookings.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No pending mentor sessions"
                description="Publish a new skill offer or add future time slots so peers can book sessions with you."
                actionLabel="Manage Offers"
                onAction={() => navigate('/mentor')}
              />
            ) : (
              activeMentorBookings.slice(0, 3).map((booking) => {
                const hasStarted = effectiveNowMs >= new Date(booking.startTime).getTime();
                return (
                  <div
                    key={booking.id}
                    style={{ backgroundColor: 'var(--bg-panel-tint)' }}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                        <span className="font-mono font-semibold text-[var(--text-primary)]">
                          {booking.id}
                        </span>
                        <span>·</span>
                        <span>{formatRelativeWindow(booking.startTime, effectiveNowMs)}</span>
                      </div>
                      <p className="mt-0.5 truncate text-xs font-bold text-[var(--text-primary)]">
                        {booking.skillTitle} · {booking.learnerName}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                        {formatDateShort(booking.startTime)} ·{' '}
                        {formatTimeRange(booking.startTime, booking.endTime)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => completeMentorSession(booking.id)}
                      style={
                        hasStarted
                          ? {
                              backgroundColor: 'var(--tone-mint-bg)',
                              color: 'var(--tone-mint-text)',
                              borderColor: 'var(--tone-mint-border)',
                            }
                          : undefined
                      }
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        hasStarted
                          ? 'hover:opacity-90'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Complete (+{booking.creditCost} cr)
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* RECOMMENDED SKILLS */}
      <section aria-label="Recommended skills">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
              Recommended for {activeMember.name}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              Click any card to inspect open slots and book in two clicks
            </p>
          </div>
          <Link
            to="/marketplace"
            className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
          >
            Browse all {db.offers.length} offers &rarr;
          </Link>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {recommendedOffers.map((offer) => (
            <SkillOfferCard
              key={offer.id}
              offer={offer}
              mentor={memberMap.get(offer.mentorId)}
              isOwnOffer={offer.mentorId === activeMember.id}
              onSelect={setSelectedOffer}
            />
          ))}
        </div>
      </section>

      {/* INSIGHTS & TOP MENTORS + RECENT ACTIVITY */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Toggleable Analytics Chart */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
                Platform Analytics
              </h3>
              <p className="text-xs text-[var(--text-secondary)]">
                {chartTab === 'credits'
                  ? 'Your credit flow breakdown'
                  : 'Offers across marketplace categories'}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setChartTab('credits')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  chartTab === 'credits'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                My Credits
              </button>
              <button
                type="button"
                onClick={() => setChartTab('categories')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  chartTab === 'categories'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                Categories
              </button>
            </div>
          </div>

          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartTab === 'credits' ? (
                <BarChart data={creditFlowData} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="credits" radius={[8, 8, 0, 0]} isAnimationActive={false}>
                    {creditFlowData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              ) : (
                <BarChart
                  data={categoryChartData}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    dataKey="category"
                    type="category"
                    width={92}
                    tick={{ fontSize: 11, fill: 'var(--text-muted)' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid var(--border-subtle)',
                      backgroundColor: 'var(--bg-surface)',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="offers" fill={chartPalette[4]} radius={[0, 8, 8, 0]} isAnimationActive={false} />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mentor Leaderboard */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Top Mentors
            </h3>
            <Award className="h-4 w-4 text-[var(--tone-peach-text)]" />
          </div>
          <div className="mt-3 divide-y divide-[var(--border-subtle)]">
            {leaderboard.map((entry, idx) => (
              <div key={entry.member.id} className="flex items-center justify-between py-2.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="w-4 font-mono text-xs font-semibold tabular-nums text-[var(--text-muted)]">
                    {idx + 1}.
                  </span>
                  <MemberAvatar
                    name={entry.member.name}
                    initials={entry.member.initials}
                    avatarUrl={entry.member.avatarUrl}
                    size="xs"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                      {entry.member.name}
                    </p>
                    <p className="text-[11px] tabular-nums text-[var(--text-muted)]">
                      {entry.averageRating > 0
                        ? `${entry.averageRating.toFixed(1)} rating`
                        : 'No ratings'}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                  {entry.completedSessions}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Wallet Activity */}
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] lg:col-span-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-bold text-[var(--text-primary)]">
              Recent Activity
            </h3>
            <Link
              to="/wallet"
              className="text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline"
            >
              Ledger &rarr;
            </Link>
          </div>
          {transactions.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                icon={Wallet}
                title="No ledger entries yet"
                description="Starting balance is 10 credits. Book or teach a session to record transactions."
              />
            </div>
          ) : (
            <div className="mt-3 divide-y divide-[var(--border-subtle)]">
              {transactions.slice(0, 4).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--text-primary)]">
                      {tx.description}
                    </p>
                    <p className="mt-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                      {tx.type} · {formatDateTime(tx.timestamp)}
                    </p>
                  </div>
                  <span
                    style={{
                      color:
                        tx.amount > 0
                          ? 'var(--tone-mint-text)'
                          : tx.amount === 0
                          ? 'var(--text-muted)'
                          : 'var(--tone-pink-text)',
                    }}
                    className="shrink-0 font-mono font-bold tabular-nums"
                  >
                    {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <BookingModal offer={selectedOffer} onClose={() => setSelectedOffer(null)} />

      <ConfirmModal
        open={Boolean(cancelTarget)}
        variant="danger"
        title="Cancel Booked Session?"
        description={
          cancelTarget
            ? `Cancel "${cancelTarget.session.skillTitle}"? This releases the time slot and refunds credits immediately.`
            : ''
        }
        details={
          cancelTarget
            ? [
                { label: 'Booking ID', value: cancelTarget.session.id },
                { label: 'Original Cost', value: `${cancelTarget.session.creditCost} credits` },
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
