import React, { useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import { Booking } from '../types';

interface RatingModalProps {
  session: Booking | null;
  onClose: () => void;
  onSubmit: (bookingId: string, rating: number) => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({ session, onClose, onSubmit }) => {
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  useEffect(() => {
    setSelectedRating(5);
    setHoveredRating(null);
  }, [session?.id]);

  useEffect(() => {
    if (!session) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [session, onClose]);

  if (!session) return null;

  const displayRating = hoveredRating ?? selectedRating;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rating-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3
              id="rating-modal-title"
              className="font-display text-lg font-bold text-[var(--text-primary)]"
            >
              Rate Your Session
            </h3>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {session.skillTitle} with {session.mentorName}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating dialog"
            className="rounded-xl p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div
          style={{ backgroundColor: 'var(--bg-panel-tint)' }}
          className="my-6 flex flex-col items-center rounded-2xl border border-[var(--border-subtle)] py-6"
        >
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const filled = star <= displayRating;
              return (
                <button
                  key={star}
                  type="button"
                  role="radio"
                  aria-checked={selectedRating === star}
                  aria-label={`${star} star${star === 1 ? '' : 's'}`}
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(null)}
                  onClick={() => setSelectedRating(star)}
                  className="rounded-xl p-1.5 transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]"
                >
                  <Star
                    style={
                      filled
                        ? { fill: 'var(--star-color)', color: 'var(--star-color)' }
                        : { color: 'var(--border-strong)' }
                    }
                    className="h-8 w-8 transition-colors"
                  />
                </button>
              );
            })}
          </div>
          <p className="mt-3 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
            {displayRating} out of 5 stars
          </p>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSubmit(session.id, selectedRating)}
            className="rounded-xl bg-[var(--btn-primary-bg)] px-5 py-2 text-xs font-semibold text-[var(--btn-primary-text)] transition-colors hover:bg-[var(--btn-primary-hover)]"
          >
            Submit Rating
          </button>
        </div>
      </div>
    </div>
  );
};
