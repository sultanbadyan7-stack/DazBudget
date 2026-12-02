import React from 'react';

interface LogoProps {
  size?: number;
  decorative?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 36,
  decorative = false,
  className = '',
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : 'رصيدي'}
      aria-hidden={decorative ? 'true' : undefined}
      className={`shrink-0 ${className}`.trim()}
    >
      <rect width="64" height="64" rx="16" fill="#0B7F70" />
      <circle cx="24" cy="15" r="6" fill="#F2A93B" />
      <rect x="8" y="20" width="48" height="36" rx="9" fill="#FFFFFF" />
      <path d="M8 28h28" stroke="#0B7F70" strokeOpacity="0.18" strokeWidth="2" fill="none" />
      <rect x="36" y="32" width="24" height="14" rx="7" fill="#E3F5F2" />
      <circle cx="47" cy="39" r="3" fill="#0B7F70" />
    </svg>
  );
};
