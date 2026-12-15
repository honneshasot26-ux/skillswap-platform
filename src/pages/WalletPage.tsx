import React, { useDeferredValue, useMemo, useState } from 'react';
import { CheckCircle2, Download, Search, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TransactionTable } from '../components/TransactionTable';
import { WalletBalanceCard } from '../components/WalletBalanceCard';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getMemberTransactions, validateLedger } from '../services/skillSwapService';
import { TransactionType } from '../types';
import { exportTransactionsToCsv } from '../utils/formatters';

type FilterTab = 'All' | TransactionType;

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'All', label: 'All Transactions' },
  { key: 'Booking', label: 'Bookings' },
  { key: 'Refund', label: 'Refunds' },
  { key: 'Earning', label: 'Earnings' },
];

export const WalletPage: React.FC = () => {
  const { db, activeMember, activeBalance, notifyToast } = useSkillSwap();
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState<FilterTab>('All');
  const [txSearch, setTxSearch] = useState('');
  const deferredTxSearch = useDeferredValue(txSearch);

  const allTransactions = useMemo(
    () => getMemberTransactions(activeMember.id, db),
    [activeMember.id, db]
  );

  const ledgerAudit = useMemo(
    () => validateLedger(activeMember.id, db),
    [activeMember.id, db]
  );

  const filteredTransactions = useMemo(() => {
    const q = deferredTxSearch.trim().toLowerCase();
    return allTransactions.filter((t) => {
      if (filterType !== 'All' && t.type !== filterType) return false;
      if (q) {
        return (
          t.description.toLowerCase().includes(q) ||
          t.bookingId.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [allTransactions, filterType, deferredTxSearch]);

  const totalEarned = allTransactions
    .filter((t) => t.type === 'Earning')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalSpent = allTransactions
    .filter((t) => t.type === 'Booking')
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const totalRefunded = allTransactions
    .filter((t) => t.type === 'Refund')
    .reduce((sum, t) => sum + t.amount, 0);

  const handleExportCsv = () => {
    if (allTransactions.length === 0) {
      notifyToast({
        type: 'info',
        title: 'Nothing to export',
        message: 'No ledger transactions exist for this member yet.',
      });
      return;
    }
    exportTransactionsToCsv(activeMember.name, allTransactions);
    notifyToast({
      type: 'success',
      title: 'CSV exported',
      message: `Downloaded ledger history for ${activeMember.name}.`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Credit Wallet &amp; Ledger
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Immutable time-credit ledger for {activeMember.name}. Every booking, refund, and earning is strictly reconciled.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 self-start rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-subtle)] whitespace-nowrap"
        >
          <Download className="h-3.5 w-3.5" />
          Export CSV
        </button>
      </div>

      {/* Balance Summary Cards */}
      <WalletBalanceCard
        balance={activeBalance}
        earned={totalEarned}
        spent={totalSpent}
        refunded={totalRefunded}
        ledgerValid={ledgerAudit.valid}
      />

      {/* Ledger Audit Verification Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3.5 text-xs shadow-[var(--shadow-card)] sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          {ledgerAudit.valid ? (
            <CheckCircle2 style={{ color: 'var(--tone-mint-text)' }} className="h-4 w-4 shrink-0" />
          ) : (
            <ShieldAlert style={{ color: 'var(--tone-pink-text)' }} className="h-4 w-4 shrink-0" />
          )}
          <span className="font-medium text-[var(--text-primary)]">
            {ledgerAudit.valid
              ? 'Wallet and transaction ledger are 100% synchronized.'
              : 'Ledger mismatch detected.'}
          </span>
        </div>

        <div className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
          Initial ({ledgerAudit.initialCredits}) + Net Ledger (
          {ledgerAudit.transactionSum >= 0
            ? `+${ledgerAudit.transactionSum}`
            : ledgerAudit.transactionSum}
          ) ={' '}
          <strong className="text-[var(--text-primary)]">
            {ledgerAudit.expectedBalance} credits
          </strong>
        </div>
      </div>

      {/* Filter Tabs + Ledger Search + Table */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div
            role="tablist"
            aria-label="Filter wallet transactions"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-1"
          >
            {FILTER_TABS.map((tab) => {
              const active = filterType === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilterType(tab.key)}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={txSearch}
                onChange={(e) => setTxSearch(e.target.value)}
                placeholder="Search booking ID or description..."
                aria-label="Search ledger transactions"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--focus-ring)] focus:outline-none"
              />
            </div>
            <span className="font-mono text-xs tabular-nums text-[var(--text-muted)] whitespace-nowrap">
              {filteredTransactions.length} entr{filteredTransactions.length === 1 ? 'y' : 'ies'}
            </span>
          </div>
        </div>

        <TransactionTable
          transactions={filteredTransactions}
          onExploreClick={() => navigate('/marketplace')}
        />
      </div>
    </div>
  );
};
