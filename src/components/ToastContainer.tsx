import React from 'react';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useToasts } from '../context/SkillSwapContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useToasts();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5"
    >
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            role="status"
            style={{
              borderColor: isSuccess
                ? 'var(--tone-mint-border)'
                : isError
                ? 'var(--tone-pink-border)'
                : 'var(--tone-lavender-border)',
            }}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-elevated)] transition-all"
          >
            <div
              style={{
                backgroundColor: isSuccess
                  ? 'var(--tone-mint-bg)'
                  : isError
                  ? 'var(--tone-pink-bg)'
                  : 'var(--tone-lavender-bg)',
                color: isSuccess
                  ? 'var(--tone-mint-text)'
                  : isError
                  ? 'var(--tone-pink-text)'
                  : 'var(--tone-lavender-text)',
              }}
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg"
            >
              {isSuccess ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : isError ? (
                <AlertCircle className="h-3.5 w-3.5" />
              ) : (
                <Info className="h-3.5 w-3.5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--text-primary)]">{toast.title}</p>
              {toast.message && (
                <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {toast.message}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-lg p-1 text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
