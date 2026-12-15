import React from 'react';
import { Receipt } from 'lucide-react';
import { Transaction } from '../types';
import { formatDateTime } from '../utils/formatters';
import { EmptyState } from './EmptyState';

interface TransactionTableProps {
  transactions: Transaction[];
  onExploreClick?: () => void;
}

export const TransactionTable: React.FC<TransactionTableProps> = React.memo(
  ({ transactions, onExploreClick }) => {
    if (transactions.length === 0) {
      return (
        <EmptyState
          icon={Receipt}
          title="No matching transactions"
          description="Your ledger view has no matching entries. Book a session or adjust your search and filter."
          actionLabel={onExploreClick ? 'Explore Marketplace' : undefined}
          onAction={onExploreClick}
        />
      );
    }

    return (
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-[var(--shadow-card)]">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr
                style={{ backgroundColor: 'var(--bg-panel-tint)' }}
                className="border-b border-[var(--border-subtle)] text-[var(--text-secondary)]"
              >
              <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Transaction ID</th>
              <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Type</th>
              <th className="px-4 py-3.5 font-semibold">Description</th>
              <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Booking Ref</th>
              <th className="px-4 py-3.5 font-semibold whitespace-nowrap">Date &amp; Time</th>
              <th className="px-4 py-3.5 text-right font-semibold whitespace-nowrap">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {transactions.map((tx) => {
              const isPositive = tx.amount > 0;
              const isZero = tx.amount === 0;
              return (
                <tr
                  key={tx.id}
                  className="transition-colors hover:bg-[var(--bg-subtle)]/45"
                >
                  <td className="px-4 py-3.5 font-mono text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                    {tx.id}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <span
                      style={{
                        color:
                          tx.type === 'Earning'
                            ? 'var(--tone-mint-text)'
                            : tx.type === 'Refund'
                            ? 'var(--tone-blue-text)'
                            : 'var(--text-primary)',
                      }}
                      className="inline-block font-semibold"
                    >
                      {tx.type}
                    </span>
                  </td>
                  <td className="min-w-[200px] px-4 py-3.5 text-[var(--text-primary)]">
                    {tx.description}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                    {tx.bookingId}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-[11px] tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                    {formatDateTime(tx.timestamp)}
                  </td>
                  <td
                    style={{
                      color: isPositive
                        ? 'var(--tone-mint-text)'
                        : isZero
                        ? 'var(--text-muted)'
                        : 'var(--tone-pink-text)',
                    }}
                    className="px-4 py-3.5 text-right font-mono font-bold tabular-nums whitespace-nowrap"
                  >
                    {isPositive ? `+${tx.amount}` : tx.amount} cr
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
});
TransactionTable.displayName = 'TransactionTable';
