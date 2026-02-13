// Design System Tokens for SkyDrop Drone Delivery App

export const colors = {
  // Primary Colors
  primary: {
    cyan: '#00f0ff',
    blue: '#0080ff',
    purple: '#8b5cf6',
    neon: '#00ffff',
  },
  
  // Background Colors
  background: {
    primary: '#0a0e1a',
    secondary: '#141824',
    tertiary: '#1a1f2e',
    card: '#1e2433',
  },
  
  // Text Colors
  text: {
    primary: '#ffffff',
    secondary: '#e5e7eb',
    tertiary: '#9ca3af',
    disabled: '#6b7280',
  },
  
  // Status Colors
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#3b82f6',
  },
  
  // Accent Colors
  accent: {
    green: '#34d399',
    yellow: '#fbbf24',
    red: '#f87171',
    pink: '#ec4899',
    orange: '#fb923c',
  },
};

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '24px',
  '2xl': '32px',
  '3xl': '48px',
  '4xl': '64px',
};

export const borderRadius = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '32px',
  full: '9999px',
};

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 240, 255, 0.05)',
  md: '0 4px 6px -1px rgba(0, 240, 255, 0.1)',
  lg: '0 10px 15px -3px rgba(0, 240, 255, 0.2)',
  xl: '0 20px 25px -5px rgba(0, 240, 255, 0.3)',
  neon: '0 0 20px rgba(0, 240, 255, 0.5)',
  glow: '0 0 30px rgba(0, 240, 255, 0.6)',
};

export const typography = {
  fontFamily: {
    sans: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'Monaco, Courier, monospace',
  },
  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '30px',
    '4xl': '36px',
    '5xl': '48px',
  },
  fontWeight: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  lineHeight: {
    tight: '1.25',
    normal: '1.5',
    relaxed: '1.75',
  },
};

export const animation = {
  duration: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },
  easing: {
    default: 'cubic-bezier(0.4, 0, 0.2, 1)',
    in: 'cubic-bezier(0.4, 0, 1, 1)',
    out: 'cubic-bezier(0, 0, 0.2, 1)',
    inOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

export const zIndex = {
  base: 0,
  dropdown: 1000,
  sticky: 1100,
  fixed: 1200,
  modal: 1300,
  popover: 1400,
  tooltip: 1500,
};
