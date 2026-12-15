import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, RotateCcw, Search, Store } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { BookingModal } from '../components/BookingModal';
import { EmptyState } from '../components/EmptyState';
import { SkillOfferCard } from '../components/SkillOfferCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import { SKILL_CATEGORIES } from '../data/initialData';
import { SkillCategory, SkillLevel, SkillOffer } from '../types';

type SortOption = 'cost-asc' | 'cost-desc' | 'rating-desc' | 'rating-asc';

const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const MarketplacePage: React.FC = () => {
  const { db, memberMap, activeMember } = useSkillSwap();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [selectedLevel, setSelectedLevel] = useState<'All' | SkillLevel>('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');
  const [selectedOffer, setSelectedOffer] = useState<SkillOffer | null>(null);

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null && qParam !== searchQuery) {
      setSearchQuery(qParam);
    }
  }, [searchParams]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    selectedLevel !== 'All' ||
    onlyAvailable;

  const filteredOffers = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();

    const matches = db.offers.filter((offer) => {
      if (selectedCategory !== 'All' && offer.category !== selectedCategory) {
        return false;
      }
      if (selectedLevel !== 'All' && offer.level !== selectedLevel) {
        return false;
      }
      if (onlyAvailable && offer.slots.every((s) => s.isBooked)) {
        return false;
      }
      if (q) {
        const matchesTitle = offer.title.toLowerCase().includes(q);
        const matchesMentor = offer.mentorName.toLowerCase().includes(q);
        if (!matchesTitle && !matchesMentor) {
          return false;
        }
      }
      return true;
    });

    return [...matches].sort((a, b) => {
      switch (sortBy) {
        case 'cost-asc':
          return a.creditCost - b.creditCost;
        case 'cost-desc':
          return b.creditCost - a.creditCost;
        case 'rating-desc':
          return b.averageRating - a.averageRating;
        case 'rating-asc':
          return a.averageRating - b.averageRating;
        default:
          return 0;
      }
    });
  }, [db.offers, deferredSearch, selectedCategory, selectedLevel, onlyAvailable, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedLevel('All');
    setOnlyAvailable(false);
    setSortBy('rating-desc');
    if (searchParams.has('q')) {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Skill Marketplace
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Find a peer mentor by skill or name, filter in one click, and book an open time slot.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" />
              Clear Filters
            </button>
          )}
          <div className="rounded-xl border border-[var(--tone-lavender-border)] bg-[var(--tone-lavender-bg)] px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-[var(--tone-lavender-text)]">
            {filteredOffers.length} of {db.offers.length} offers
          </div>
        </div>
      </div>

      {/* Search, Level, Sort & Availability Toolbar */}
      <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-card)]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Dynamic Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by skill title or mentor name..."
              aria-label="Search skill offers"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 py-2.5 pr-3 pl-10 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
            />
          </div>

          {/* Level Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as 'All' | SkillLevel)}
              aria-label="Filter by skill level"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 px-3 py-2.5 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
            >
              <option value="All">All Levels</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="relative md:col-span-3">
            <ArrowUpDown className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort offers"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 py-2.5 pr-3 pl-9 text-xs font-medium text-[var(--text-primary)] focus:border-[var(--focus-ring)] focus:bg-[var(--bg-surface)] focus:outline-none"
            >
              <option value="rating-desc">Sort: Highest rating</option>
              <option value="rating-asc">Sort: Lowest rating</option>
              <option value="cost-asc">Sort: Lowest credit cost</option>
              <option value="cost-desc">Sort: Highest credit cost</option>
            </select>
          </div>

          {/* Open Slots Quick Toggle */}
          <div className="md:col-span-2">
            <button
              type="button"
              onClick={() => setOnlyAvailable((prev) => !prev)}
              aria-pressed={onlyAvailable}
              className={`w-full rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                onlyAvailable
                  ? 'border-[var(--tone-mint-border)] bg-[var(--tone-mint-bg)] text-[var(--tone-mint-text)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]/65 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {onlyAvailable ? 'Open Slots Only ✓' : 'Open Slots Only'}
            </button>
          </div>
        </div>

        {/* One-Click Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-1.5 border-t border-[var(--border-subtle)] pt-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCategory === 'All'}
            onClick={() => setSelectedCategory('All')}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              selectedCategory === 'All'
                ? 'bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-text)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            All Categories
          </button>
          {SKILL_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'bg-[var(--nav-active-bg)] font-semibold text-[var(--nav-active-text)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      {filteredOffers.length === 0 ? (
        <EmptyState
          icon={Store}
          title="No marketplace results"
          description="No skill offers matched your search and filter combination. Try clearing filters or searching another topic."
          actionLabel="Reset Filters"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredOffers.map((offer) => (
            <SkillOfferCard
              key={offer.id}
              offer={offer}
              mentor={memberMap.get(offer.mentorId)}
              isOwnOffer={offer.mentorId === activeMember.id}
              onSelect={setSelectedOffer}
            />
          ))}
        </div>
      )}

      <BookingModal offer={selectedOffer} onClose={() => setSelectedOffer(null)} />
    </div>
  );
};
