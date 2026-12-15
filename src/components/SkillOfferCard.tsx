import React from 'react';
import { Clock, Star } from 'lucide-react';
import { Member, SkillOffer } from '../types';
import { CATEGORY_THEME_MAP } from '../utils/themeHelpers';
import { MemberAvatar } from './MemberAvatar';

interface SkillOfferCardProps {
  offer: SkillOffer;
  mentor?: Member;
  isOwnOffer: boolean;
  onSelect: (offer: SkillOffer) => void;
}

export const SkillOfferCard: React.FC<SkillOfferCardProps> = React.memo(
  ({ offer, mentor, isOwnOffer, onSelect }) => {
    const openSlotCount = offer.slots.filter((s) => !s.isBooked).length;
    const isFullyBooked = openSlotCount === 0;
    const catStyle = CATEGORY_THEME_MAP[offer.category];

    return (
      <article className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-card)] transition-colors duration-100 hover:border-[var(--border-strong)]">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <div className="flex items-center gap-1.5 truncate">
              <span
                style={{
                  backgroundColor: catStyle.bgVar,
                  borderColor: catStyle.borderVar,
                  color: catStyle.textVar,
                }}
                className="rounded-lg border px-2 py-0.5 text-[11px] font-semibold"
              >
                {offer.category}
              </span>
              <span>{offer.level}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="h-3 w-3" />
                {offer.duration}m
              </span>
            </div>
            {isFullyBooked && (
              <span
                style={{
                  backgroundColor: 'var(--tone-pink-bg)',
                  borderColor: 'var(--tone-pink-border)',
                  color: 'var(--tone-pink-text)',
                }}
                className="shrink-0 rounded-lg border px-2 py-0.5 text-[10px] font-bold tracking-wide"
              >
                FULLY BOOKED
              </span>
            )}
          </div>

          <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-[var(--text-primary)]">
            {offer.title}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {offer.description}
          </p>
        </div>

        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <MemberAvatar
                name={offer.mentorName}
                initials={mentor?.initials || offer.mentorName.slice(0, 2).toUpperCase()}
                avatarUrl={mentor?.avatarUrl}
                size="xs"
              />
              <span className="truncate text-xs font-medium text-[var(--text-secondary)]">
                {offer.mentorName}
                {isOwnOffer ? ' (You)' : ''}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1 text-xs tabular-nums text-[var(--text-primary)]">
              <Star
                style={{ fill: 'var(--star-color)', color: 'var(--star-color)' }}
                className="h-3.5 w-3.5"
              />
              <span className="font-semibold">
                {offer.ratingCount > 0 ? offer.averageRating.toFixed(1) : 'New'}
              </span>
              {offer.ratingCount > 0 && (
                <span className="text-[var(--text-muted)]">({offer.ratingCount})</span>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3">
            <div className="text-xs">
              <span className="font-mono text-sm font-bold tabular-nums text-[var(--text-primary)]">
                {offer.creditCost}
              </span>{' '}
              <span className="text-[var(--text-muted)]">
                credit{offer.creditCost === 1 ? '' : 's'}
              </span>
              <span className="mx-1.5 text-[var(--border-strong)]">/</span>
              <span
                style={{
                  color: isFullyBooked ? 'var(--tone-pink-text)' : 'var(--tone-mint-text)',
                }}
                className="tabular-nums font-semibold"
              >
                {openSlotCount} open
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSelect(offer)}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-100 whitespace-nowrap ${
                isFullyBooked
                  ? 'border border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                  : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]'
              }`}
            >
              {isFullyBooked ? 'View Details' : 'Book Session'}
            </button>
          </div>
        </div>
      </article>
    );
  }
);
SkillOfferCard.displayName = 'SkillOfferCard';
