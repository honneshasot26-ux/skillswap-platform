import { Transaction } from '../types';

export function formatDateShort(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTimeRange(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  const opts: Intl.DateTimeFormatOptions = {
    hour: 'numeric',
    minute: '2-digit',
  };
  return `${start.toLocaleTimeString('en-US', opts)} – ${end.toLocaleTimeString('en-US', opts)}`;
}

export function formatTimeSingle(isoString: string): string {
  return new Date(isoString).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatRelativeWindow(startIso: string, nowMs: number): string {
  const diffMs = new Date(startIso).getTime() - nowMs;
  if (diffMs <= 0) {
    const pastMins = Math.floor(Math.abs(diffMs) / 60000);
    if (pastMins < 60) return `Started ${pastMins}m ago`;
    const pastHours = Math.floor(pastMins / 60);
    return `Started ${pastHours}h ago`;
  }
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `In ${mins}m`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  if (hours < 24) {
    return remMins > 0 ? `In ${hours}h ${remMins}m` : `In ${hours}h`;
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

export function exportTransactionsToCsv(memberName: string, transactions: Transaction[]): void {
  const headers = ['Transaction ID', 'Member ID', 'Type', 'Credit Amount', 'Timestamp', 'Booking ID', 'Description'];
  const rows = transactions.map((tx) => [
    tx.id,
    tx.memberId,
    tx.type,
    tx.amount.toString(),
    tx.timestamp,
    tx.bookingId,
    `"${tx.description.replace(/"/g, '""')}"`,
  ]);
  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `skillswap-ledger-${memberName.toLowerCase().replace(/\s+/g, '-')}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
