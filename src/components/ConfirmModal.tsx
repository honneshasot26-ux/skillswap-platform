import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  details?: { label: string; value: string }[];
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'primary',
  details,
  onConfirm,
  onCancel,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)]">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              style={{
                backgroundColor:
                  variant === 'danger' ? 'var(--tone-pink-bg)' : 'var(--tone-lavender-bg)',
                color:
                  variant === 'danger' ? 'var(--tone-pink-text)' : 'var(--tone-lavender-text)',
              }}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            >
              <AlertTriangle className="h-4 w-4" />
            </div>
            <h3
              id="confirm-modal-title"
              className="font-display text-base font-bold text-[var(--text-primary)]"
            >
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close dialog"
            className="rounded-xl p-1.5 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>

        {details && details.length > 0 && (
          <dl
            style={{ backgroundColor: 'var(--bg-panel-tint)' }}
            className="mt-4 divide-y divide-[var(--border-subtle)] rounded-2xl border border-[var(--border-subtle)] px-4 py-2"
          >
            {details.map((row) => (
              <div key={row.label} className="flex items-center justify-between py-2.5 text-xs">
                <dt className="text-[var(--text-secondary)]">{row.label}</dt>
                <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)]"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={
              variant === 'danger'
                ? {
                    backgroundColor: 'var(--tone-pink-bg)',
                    color: 'var(--tone-pink-text)',
                    borderColor: 'var(--tone-pink-border)',
                  }
                : undefined
            }
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
              variant === 'danger'
                ? 'border hover:opacity-90'
                : 'bg-[var(--btn-primary-bg)] text-[var(--btn-primary-text)] hover:bg-[var(--btn-primary-hover)]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
