import React from 'react';

interface BrandMarkProps {
  size?: 'sm' | 'md';
  showWordmark?: boolean;
  className?: string;
}

/**
 * Minimal compass-inspired emblem paired with the Agent Roger wordmark,
 * reflecting thoughtful career navigation and direction.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  showWordmark = true,
  className = '',
}) => {
  const iconSize = size === 'sm' ? 'w-5 h-5' : 'w-6 h-6';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <circle cx="14" cy="14" r="11.5" stroke="#1A2736" strokeWidth="1.5" />
        <path d="M14 2.5V5" stroke="#C4A97C" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M14 23V25.5" stroke="#E5E2D9" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M2.5 14H5" stroke="#E5E2D9" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M23 14H25.5" stroke="#E5E2D9" strokeWidth="1.4" strokeLinecap="round" />
        <polygon points="14,7 17.2,14 14,13.1 10.8,14" fill="#255A92" />
        <polygon points="14,21 17.2,14 14,14.9 10.8,14" fill="#C4A97C" />
        <circle cx="14" cy="14" r="1.4" fill="#1A2736" />
      </svg>
      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-[#1A2736] text-lg sm:text-[19px] leading-none">
          Agent Roger
        </span>
      )}
    </span>
  );
};

interface EditorialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
}

export const EditorialButton: React.FC<EditorialButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...rest
}) => {
  const variantClass =
    variant === 'primary'
      ? 'ar-btn-primary'
      : variant === 'secondary'
      ? 'ar-btn-secondary'
      : 'ar-link inline-flex items-center gap-1.5';

  const sizeClass =
    variant === 'ghost'
      ? 'text-xs sm:text-sm'
      : size === 'sm'
      ? 'px-3.5 py-2 text-xs'
      : 'px-5 py-2.5 text-sm';

  return (
    <button className={`${variantClass} ${sizeClass} ${className}`} {...rest}>
      {children}
    </button>
  );
};

interface EditorialBadgeProps {
  tone?: 'positive' | 'caution' | 'danger' | 'neutral';
  className?: string;
  children: React.ReactNode;
}

export const EditorialBadge: React.FC<EditorialBadgeProps> = ({
  tone = 'neutral',
  className = '',
  children,
}) => {
  const toneClass =
    tone === 'positive'
      ? 'ar-badge-positive'
      : tone === 'caution'
      ? 'ar-badge-caution'
      : tone === 'danger'
      ? 'ar-badge-danger'
      : 'ar-badge-neutral';

  return <span className={`ar-badge ${toneClass} ${className}`}>{children}</span>;
};
