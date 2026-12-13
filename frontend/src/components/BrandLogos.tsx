import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

const baseStyle: React.CSSProperties = {
  display: 'inline-block',
  flexShrink: 0,
  verticalAlign: 'middle',
};

export const WhatsAppLogo: React.FC<LogoProps> = ({ size = 16, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={baseStyle}
  >
    <path
      d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2z"
      fill="#25D366"
    />
    <path
      d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01s-.52.07-.79.37c-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"
      fill="#FFFFFF"
    />
  </svg>
);

export const InstagramLogo: React.FC<LogoProps> = ({ size = 16, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={baseStyle}
  >
    <defs>
      <radialGradient id="yvd-ig-grad" cx="30%" cy="107%" r="150%">
        <stop offset="0%" stopColor="#FDF497" />
        <stop offset="5%" stopColor="#FDF497" />
        <stop offset="45%" stopColor="#FD5949" />
        <stop offset="60%" stopColor="#D6249F" />
        <stop offset="90%" stopColor="#285AEB" />
      </radialGradient>
    </defs>
    <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#yvd-ig-grad)" />
    <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="3.8" stroke="#FFFFFF" strokeWidth="1.65" />
    <circle cx="12" cy="12" r="3.2" stroke="#FFFFFF" strokeWidth="1.65" />
    <circle cx="16.1" cy="7.9" r="1.05" fill="#FFFFFF" />
  </svg>
);

export const GmailLogo: React.FC<LogoProps> = ({ size = 16, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={baseStyle}
  >
    <path d="M2 6.8v11.4c0 1 .8 1.8 1.8 1.8H6V11.2L2 8.2V6.8z" fill="#4285F4" />
    <path d="M22 6.8v11.4c0 1-.8 1.8-1.8 1.8H18v-8.8l4-3V6.8z" fill="#34A853" />
    <path d="M18 11.2V5.1l2.2-1.6c1-.7 1.8 0 1.8 1.2v3.5l-4 3z" fill="#FBBC04" />
    <path d="M6 11.2V5.1l6 4.5 6-4.5v6.1l-6 4.5-6-4.5z" fill="#EA4335" />
    <path d="M2 8.2V4.7c0-1.2.8-1.9 1.8-1.2L6 5.1v6.1l-4-3z" fill="#C5221F" />
  </svg>
);

export const GoogleMapsLogo: React.FC<LogoProps> = ({ size = 16, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={baseStyle}
  >
    <path
      d="M14.7 2.45A7.46 7.46 0 0 0 12 2C8.92 2 6.28 3.85 5.13 6.5l4.19 3.52 5.38-7.57z"
      fill="#EA4335"
    />
    <path
      d="M5.13 6.5A7.46 7.46 0 0 0 4.5 9.5c0 1.84.66 3.52 1.76 4.82l4.46-5.3L5.13 6.5z"
      fill="#FBBC04"
    />
    <path
      d="M14.7 2.45L9.32 10.02l4.18 3.52 4.82-5.73A7.51 7.51 0 0 0 14.7 2.45z"
      fill="#4285F4"
    />
    <path
      d="M18.32 7.81l-4.82 5.73-2.78 3.3c.72 1.19 1.28 2.49 1.28 4.16 0 .55.45 1 1 1 .55 0 1-.45 1-1 0-2.6 1.98-4.7 3.74-7.06 1.12-1.5 1.76-3.27 1.76-5.22 0-.31-.06-.61-.18-.91z"
      fill="#34A853"
    />
    <path
      d="M6.26 14.32c.93 1.1 2.02 2.2 2.9 3.38.55.74 1.07 1.54 1.56 2.3l2.78-3.3-2.78-2.34-4.46-.04z"
      fill="#1A73E8"
    />
    <circle cx="12" cy="9.5" r="2.6" fill="#FFFFFF" />
  </svg>
);

export const GoogleGLogo: React.FC<LogoProps> = ({ size = 15, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={baseStyle}
  >
    <path
      d="M21.8 12.23c0-.72-.06-1.41-.18-2.08H12v3.94h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.5z"
      fill="#4285F4"
    />
    <path
      d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.98-3.46.98-2.66 0-4.91-1.8-5.71-4.21H2.88v2.64A10 10 0 0 0 12 22z"
      fill="#34A853"
    />
    <path
      d="M6.29 13.74A6 6 0 0 1 5.98 12c0-.6.11-1.19.31-1.74V7.62H2.88A10 10 0 0 0 2 12c0 1.61.39 3.14 1.08 4.38l3.21-2.64z"
      fill="#FBBC05"
    />
    <path
      d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.75 2 12 2A10 10 0 0 0 2.88 7.62l3.41 2.64c.8-2.41 3.05-4.21 5.71-4.21z"
      fill="#EA4335"
    />
  </svg>
);
