import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Clock,
  Coins,
  LayoutDashboard,
  Menu,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Store,
  Wallet,
  X,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { BookingModal } from '../components/BookingModal';
import { ConfirmModal } from '../components/ConfirmModal';
import { MemberAvatar } from '../components/MemberAvatar';
import { MemberSelector } from '../components/MemberSelector';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SkillOffer } from '../types';
import { formatDateTime } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/marketplace', label: 'Skill Marketplace', icon: Store },
  { to: '/wallet', label: 'Credit Wallet', icon: Wallet },
  { to: '/sessions', label: 'My Sessions', icon: CalendarCheck },
  { to: '/mentor', label: 'Mentor Desk', icon: Briefcase },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    db,
    activeMember,
    activeBalance,
    notifications,
    unreadCount,
    clockOffsetHours,
    theme,
    setTheme,
    resetAllDemoData,
    markNotificationsRead,
    shiftDemoClock,
    resetDemoClock,
  } = useSkillSwap();

  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [clockOpen, setClockOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  // Global quick search state
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [quickBookOffer, setQuickBookOffer] = useState<SkillOffer | null>(null);

  const notifRef = useRef<HTMLDivElement>(null);
  const clockRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setSearchFocused(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (clockRef.current && !clockRef.current.contains(e.target as Node)) {
        setClockOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        document.activeElement?.tagName !== 'SELECT'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setClockOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const upcomingLearnerCount = useMemo(
    () =>
      db.bookings.filter(
        (b) => b.learnerId === activeMember.id && b.status === 'Booked'
      ).length,
    [db.bookings, activeMember.id]
  );

  const incomingMentorBookedCount = useMemo(
    () =>
      db.bookings.filter(
        (b) => b.mentorId === activeMember.id && b.status === 'Booked'
      ).length,
    [db.bookings, activeMember.id]
  );

  const globalResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return [];
    return db.offers
      .filter(
        (o) =>
          o.title.toLowerCase().includes(q) ||
          o.mentorName.toLowerCase().includes(q) ||
          o.category.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [db.offers, globalQuery]);

  return (
    <div
      style={{ backgroundImage: 'var(--bg-canvas-gradient)' }}
      className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] lg:flex">
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-[var(--border-subtle)] px-6">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--tone-lavender-border)] bg-[var(--tone-lavender-bg)] text-[var(--text-primary)] shadow-sm">
              <BookOpen className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)]">
              SkillSwap
            </span>
          </NavLink>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3.5 py-5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const badge =
              item.to === '/sessions' && upcomingLearnerCount > 0
                ? upcomingLearnerCount
                : item.to === '/mentor' && incomingMentorBookedCount > 0
                ? incomingMentorBookedCount
                : null;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-all duration-150 whitespace-nowrap ${
                    isActive
                      ? 'border border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-text)] shadow-sm'
                      : 'border border-transparent font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badge !== null && (
                  <span className="rounded-md bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--text-primary)] ring-1 ring-[var(--border-subtle)]">
                    {badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Active Member Summary + Reset */}
        <div className="border-t border-[var(--border-subtle)] p-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <MemberAvatar
                name={activeMember.name}
                initials={activeMember.initials}
                avatarUrl={activeMember.avatarUrl}
                size="md"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                  {activeMember.name}
                </p>
                <p className="truncate text-[11px] text-[var(--text-muted)]">
                  {activeMember.role}
                </p>
              </div>
            </div>

            <NavLink
              to="/wallet"
              className="mt-3 flex items-center justify-between rounded-xl border border-[var(--tone-blue-border)] bg-[var(--tone-blue-bg)] px-3 py-2 transition-opacity hover:opacity-90"
            >
              <span className="flex items-center gap-1.5 text-xs font-medium text-[var(--tone-blue-text)]">
                <Coins className="h-3.5 w-3.5" />
                Wallet Balance
              </span>
              <span className="font-mono text-xs font-bold tabular-nums text-[var(--text-primary)]">
                {activeBalance} cr
              </span>
            </NavLink>
          </div>

          <button
            type="button"
            onClick={() => setResetModalOpen(true)}
            title="Restore initial 5 members, 10-credit wallets, and 13 offers"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--tone-pink-bg)] hover:text-[var(--tone-pink-text)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        {/* Top Navbar */}
        <header
          style={{ backgroundColor: 'var(--bg-header)' }}
          className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 sm:px-6"
        >
          {/* Left: Mobile Menu + Global Search */}
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] lg:hidden"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            <NavLink to="/" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--tone-lavender-border)] bg-[var(--tone-lavender-bg)] text-[var(--text-primary)]">
                <BookOpen className="h-3.5 w-3.5" />
              </div>
              <span className="font-display text-sm font-bold text-[var(--text-primary)]">
                SkillSwap
              </span>
            </NavLink>

            {/* Global Quick Search */}
            <div ref={searchRef} className="relative hidden max-w-md flex-1 md:block">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                ref={searchInputRef}
                type="search"
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setGlobalQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Quick search skills or mentors... (press /)"
                aria-label="Global quick search"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-8 pl-9 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none"
              />
              {globalQuery && (
                <button
                  type="button"
                  onClick={() => setGlobalQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}

              {searchFocused && globalQuery.trim().length > 0 && (
                <div className="absolute top-full left-0 z-40 mt-2 w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]">
                  {globalResults.length === 0 ? (
                    <div className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                      No skills or mentors matching "{globalQuery}"
                    </div>
                  ) : (
                    <>
                      <div className="space-y-1">
                        {globalResults.map((offer) => {
                          const openCount = offer.slots.filter((s) => !s.isBooked).length;
                          return (
                            <button
                              key={offer.id}
                              type="button"
                              onClick={() => {
                                setQuickBookOffer(offer);
                                setSearchFocused(false);
                              }}
                              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition-colors hover:bg-[var(--bg-subtle)]"
                            >
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                                  {offer.title}
                                </p>
                                <p className="truncate text-[11px] text-[var(--text-muted)]">
                                  {offer.mentorName} · {offer.category} · {openCount} open
                                </p>
                              </div>
                              <span className="shrink-0 rounded-md bg-[var(--tone-lavender-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--tone-lavender-text)]">
                                {offer.creditCost} cr
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigate(`/marketplace?q=${encodeURIComponent(globalQuery.trim())}`);
                          setSearchFocused(false);
                        }}
                        className="mt-1.5 w-full rounded-xl border-t border-[var(--border-subtle)] px-3 py-2 text-center text-[11px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                      >
                        View all results in Skill Marketplace &rarr;
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Two-Theme Switcher, Time Sim, Notifications, Member Switcher */}
          <div className="flex items-center gap-2">
            {/* Two-Theme Switcher: Soft Pastel vs Clean Neutral */}
            <div
              role="group"
              aria-label="Color theme switcher"
              title="Switch visual theme (saved automatically)"
              className="hidden items-center gap-0.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5 sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => setTheme('pastel')}
                aria-pressed={theme === 'pastel'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-100 whitespace-nowrap ${
                  theme === 'pastel'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-[#CEBBE9] bg-gradient-to-tr from-[#E6DDF5] via-[#F8E1E7] to-[#DFECF7]"
                />
                Soft Pastel
              </button>
              <button
                type="button"
                onClick={() => setTheme('neutral')}
                aria-pressed={theme === 'neutral'}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-100 whitespace-nowrap ${
                  theme === 'neutral'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full border border-[#CCC3B5] bg-gradient-to-tr from-[#E1EAE2] via-[#EFE0E0] to-[#EAE4D9]"
                />
                Clean Neutral
              </button>
            </div>

            {/* Compact mobile theme toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'pastel' ? 'neutral' : 'pastel')}
              title={`Theme: ${theme === 'pastel' ? 'Soft Pastel' : 'Clean Neutral'} (click to switch)`}
              aria-label="Toggle visual theme"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] sm:hidden"
            >
              <Palette className="h-4 w-4" />
            </button>

            {/* Demo Clock Control */}
            <div ref={clockRef} className="relative">
              <button
                type="button"
                onClick={() => setClockOpen((prev) => !prev)}
                title="Simulate future time to test session completion and late cancellation rules"
                aria-label="Session time simulator"
                className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  clockOffsetHours !== 0
                    ? 'border-[var(--tone-peach-border)] bg-[var(--tone-peach-bg)] text-[var(--tone-peach-text)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span className="hidden font-mono tabular-nums xl:inline">
                  {clockOffsetHours === 0 ? 'Live Time' : `+${clockOffsetHours}h`}
                </span>
              </button>

              {clockOpen && (
                <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-elevated)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Session Time Simulator
                    </span>
                    <span className="rounded-md bg-[var(--tone-lavender-bg)] px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--tone-lavender-text)]">
                      {clockOffsetHours >= 0 ? `+${clockOffsetHours}h` : `${clockOffsetHours}h`}
                    </span>
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    Defaults to live time. Shift forward to test completing started sessions or &lt; 2h cancellations immediately.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => shiftDemoClock(2)}
                      className="rounded-lg bg-[var(--btn-primary-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)]"
                    >
                      +2 Hours
                    </button>
                    <button
                      type="button"
                      onClick={() => shiftDemoClock(6)}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      +6 Hours
                    </button>
                    <button
                      type="button"
                      onClick={resetDemoClock}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    >
                      Reset Live
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Notifications Center */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  setNotifOpen(next);
                  if (next && unreadCount > 0) {
                    markNotificationsRead();
                  }
                }}
                title="View activity notifications"
                aria-label="Open notifications"
                className="relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)]"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--btn-primary-bg)] px-1 font-mono text-[10px] font-bold text-[var(--btn-primary-text)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 z-40 mt-2 w-80 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-elevated)]">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markNotificationsRead}
                      className="text-[11px] font-semibold text-[var(--text-secondary)] hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 divide-y divide-[var(--border-subtle)] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-[var(--text-muted)]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.slice(0, 8).map((n) => (
                        <div key={n.id} className="px-4 py-3">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-[var(--text-primary)]">
                              {n.title}
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">
                              {formatDateTime(n.timestamp).split(',')[0]}
                            </span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Member Selector Dropdown */}
            <MemberSelector />
          </div>
        </header>

        {/* Collapsible Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-4 py-3 lg:hidden">
            {/* Mobile Quick Search */}
            <div className="relative mb-3 md:hidden">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalQuery.trim()) {
                    navigate(`/marketplace?q=${encodeURIComponent(globalQuery.trim())}`);
                    setMobileMenuOpen(false);
                  }
                }}
                placeholder="Search skills or mentors & press Enter..."
                aria-label="Mobile quick search"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)] focus:outline-none"
              />
            </div>

            <nav className="space-y-1" aria-label="Mobile navigation">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                        isActive
                          ? 'border border-[var(--nav-active-border)] bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-text)]'
                          : 'font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
              <div className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
                <button
                  type="button"
                  onClick={() => setTheme('pastel')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    theme === 'pastel'
                      ? 'bg-[var(--nav-active-bg)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Soft Pastel
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('neutral')}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold ${
                    theme === 'neutral'
                      ? 'bg-[var(--nav-active-bg)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Clean Neutral
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setResetModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Demo Data
              </button>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Quiet Footer */}
        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/70 px-4 py-4 text-xs text-[var(--text-secondary)] sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[var(--tone-lavender-text)]" />
              <span className="font-semibold text-[var(--text-primary)]">SkillSwap</span>
              <span aria-hidden="true">·</span>
              <span>Teach What You Know. Learn What You Love.</span>
            </div>
            <div className="font-mono text-[11px] font-semibold text-[var(--text-primary)]">
              ROLL NUMBER: 2601030101
            </div>
          </div>
        </footer>
      </div>

      {/* Quick Booking Modal opened from Global Search */}
      <BookingModal offer={quickBookOffer} onClose={() => setQuickBookOffer(null)} />

      {/* Reset Demo Data Confirmation Dialog */}
      <ConfirmModal
        open={resetModalOpen}
        variant="danger"
        title="Reset Demo Data?"
        description="This will restore all 5 demo members to their initial 10-credit balances, restore the 13 original skill offers and time slots, and clear all bookings, ratings, and transactions created during testing."
        confirmLabel="Reset All Data"
        cancelLabel="Keep Current Data"
        onConfirm={() => {
          resetAllDemoData();
          setResetModalOpen(false);
        }}
        onCancel={() => setResetModalOpen(false)}
      />
    </div>
  );
};
