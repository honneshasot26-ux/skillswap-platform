import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { getMemberBalance } from '../services/skillSwapService';
import { MemberAvatar } from './MemberAvatar';

export const MemberSelector: React.FC = () => {
  const { db, activeMember, activeBalance, switchMember } = useSkillSwap();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Switch active demo member"
        aria-label="Switch active demo member"
        className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-left transition-colors hover:bg-[var(--bg-subtle)]"
      >
        <MemberAvatar
          name={activeMember.name}
          initials={activeMember.initials}
          avatarUrl={activeMember.avatarUrl}
          size="xs"
        />
        <div className="hidden min-w-0 sm:block">
          <div className="max-w-[125px] truncate text-xs font-semibold text-[var(--text-primary)]">
            {activeMember.name}
          </div>
        </div>
        <span className="rounded-md bg-[var(--tone-lavender-bg)] px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[var(--tone-lavender-text)]">
          {activeBalance}c
        </span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Demo Members"
          className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold tracking-wide text-[var(--text-muted)]">
            Switch Demo Member
          </div>
          <div className="mt-1 space-y-1">
            {db.members.map((member) => {
              const isSelected = member.id === activeMember.id;
              const bal = getMemberBalance(member.id, db);
              return (
                <button
                  key={member.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    switchMember(member.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                    isSelected
                      ? 'bg-[var(--nav-active-bg)] text-[var(--nav-active-text)]'
                      : 'text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <MemberAvatar
                    name={member.name}
                    initials={member.initials}
                    avatarUrl={member.avatarUrl}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold">{member.name}</span>
                      <span className="font-mono text-xs font-semibold tabular-nums text-[var(--tone-lavender-text)]">
                        {bal} cr
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">{member.role}</p>
                  </div>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-[var(--text-primary)]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
