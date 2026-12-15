import React from 'react';
import { ArrowDownLeft, ArrowUpRight, Coins, RotateCcw } from 'lucide-react';

interface WalletBalanceCardProps {
  balance: number;
  earned: number;
  spent: number;
  refunded: number;
  ledgerValid: boolean;
}

export const WalletBalanceCard: React.FC<WalletBalanceCardProps> = React.memo(
  ({ balance, earned, spent, refunded, ledgerValid }) => {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        style={{
          backgroundColor: 'var(--tone-lavender-bg)',
          borderColor: 'var(--tone-lavender-border)',
        }}
        className="rounded-2xl border p-5 shadow-[var(--shadow-card)]"
      >
        <div
          style={{ color: 'var(--tone-lavender-text)' }}
          className="flex items-center justify-between"
        >
          <span className="text-xs font-semibold">Available Time Credits</span>
          <Coins className="h-4 w-4" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            {balance}
          </span>
          <span className="text-xs font-medium text-[var(--text-secondary)]">credits</span>
        </div>
        <p style={{ color: 'var(--tone-lavender-text)' }} className="mt-2 text-[11px]">
          {ledgerValid ? 'Ledger verified · Base 10 cr' : 'Ledger reconciliation check'}
        </p>
      </div>

      <div
        style={{
          backgroundColor: 'var(--tone-mint-bg)',
          borderColor: 'var(--tone-mint-border)',
        }}
        className="rounded-2xl border p-5 shadow-[var(--shadow-card)]"
      >
        <div
          style={{ color: 'var(--tone-mint-text)' }}
          className="flex items-center justify-between"
        >
          <span className="text-xs font-semibold">Total Credits Earned</span>
          <ArrowDownLeft className="h-4 w-4" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            +{earned}
          </span>
          <span style={{ color: 'var(--tone-mint-text)' }} className="text-xs">
            from mentoring
          </span>
        </div>
        <p style={{ color: 'var(--tone-mint-text)' }} className="mt-2 text-[11px]">
          Awarded on session completion
        </p>
      </div>

      <div
        style={{
          backgroundColor: 'var(--tone-peach-bg)',
          borderColor: 'var(--tone-peach-border)',
        }}
        className="rounded-2xl border p-5 shadow-[var(--shadow-card)]"
      >
        <div
          style={{ color: 'var(--tone-peach-text)' }}
          className="flex items-center justify-between"
        >
          <span className="text-xs font-semibold">Total Credits Spent</span>
          <ArrowUpRight className="h-4 w-4" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            {spent}
          </span>
          <span style={{ color: 'var(--tone-peach-text)' }} className="text-xs">
            on bookings
          </span>
        </div>
        <p style={{ color: 'var(--tone-peach-text)' }} className="mt-2 text-[11px]">
          Deducted when booking a slot
        </p>
      </div>

      <div
        style={{
          backgroundColor: 'var(--tone-blue-bg)',
          borderColor: 'var(--tone-blue-border)',
        }}
        className="rounded-2xl border p-5 shadow-[var(--shadow-card)]"
      >
        <div
          style={{ color: 'var(--tone-blue-text)' }}
          className="flex items-center justify-between"
        >
          <span className="text-xs font-semibold">Total Credits Refunded</span>
          <RotateCcw className="h-4 w-4" />
        </div>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-3xl font-bold tabular-nums text-[var(--text-primary)]">
            +{refunded}
          </span>
          <span style={{ color: 'var(--tone-blue-text)' }} className="text-xs">
            returned
          </span>
        </div>
        <p style={{ color: 'var(--tone-blue-text)' }} className="mt-2 text-[11px]">
          100% if &ge; 2h · 50% floor if &lt; 2h
        </p>
        </div>
      </div>
    );
  }
);
WalletBalanceCard.displayName = 'WalletBalanceCard';
