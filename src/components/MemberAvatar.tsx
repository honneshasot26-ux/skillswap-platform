import React, { useState } from 'react';

interface MemberAvatarProps {
  name: string;
  initials: string;
  avatarUrl?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<MemberAvatarProps['size']>, string> = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  name,
  initials,
  avatarUrl,
  size = 'sm',
}) => {
  const [imgError, setImgError] = useState(false);

  if (!avatarUrl || imgError) {
    return (
      <div
        aria-label={name}
        className={`${SIZE_CLASSES[size]} inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--tone-lavender-bg)] font-semibold text-[var(--tone-lavender-text)] ring-1 ring-[var(--tone-lavender-border)]`}
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={avatarUrl}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setImgError(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover ring-1 ring-[var(--border-subtle)]`}
    />
  );
};
