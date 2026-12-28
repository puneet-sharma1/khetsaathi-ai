import React from 'react';

interface KhetSaathiMarkProps {
  className?: string;
}

/**
 * Lightweight KhetSaathi (खेतसाथी) brand emblem:
 * Two-leaf green sprout with a subtle AI sparkle in forest-green palette.
 */
export const KhetSaathiMark: React.FC<KhetSaathiMarkProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="16" cy="17" r="9" fill="#A8C5A2" fillOpacity="0.18" />
    <path
      d="M10.5 25.2C12.2 24.3 14.0 23.9 16 23.9C18.0 23.9 19.8 24.3 21.5 25.2"
      stroke="#A8C5A2"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path d="M16 24V14.2" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
    <path
      d="M15.8 18.6C11.4 18.7 8.4 15.8 8.3 11.4C12.6 11.3 15.7 14.2 15.8 18.6Z"
      fill="#A8C5A2"
      stroke="#FFFFFF"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path
      d="M16.2 16.4C20.4 16.5 23.7 13.5 23.8 9.2C19.5 9.1 16.3 12.1 16.2 16.4Z"
      fill="#FFFFFF"
    />
    <path
      d="M9.6 5.6L10.3 7.6L12.3 8.3L10.3 9L9.6 11L8.9 9L6.9 8.3L8.9 7.6L9.6 5.6Z"
      fill="#D9A441"
    />
    <circle cx="23.4" cy="5.8" r="1.15" fill="#A8C5A2" />
  </svg>
);
