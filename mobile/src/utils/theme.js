export const colors = {
  // Primary brand
  primary: '#6C63FF',
  primaryLight: '#8B84FF',
  primaryDark: '#4A42E8',

  // Background
  bg: '#0F0F1A',
  bgCard: '#1A1A2E',
  bgInput: '#252540',
  bgElevated: '#1E1E35',

  // Text
  textPrimary: '#F0F0FF',
  textSecondary: '#9090B0',
  textMuted: '#5A5A7A',

  // Status colors
  pending: '#F59E0B',
  pendingBg: 'rgba(245,158,11,0.15)',
  inProgress: '#3B82F6',
  inProgressBg: 'rgba(59,130,246,0.15)',
  completed: '#10B981',
  completedBg: 'rgba(16,185,129,0.15)',

  // Priority colors
  high: '#EF4444',
  highBg: 'rgba(239,68,68,0.15)',
  medium: '#F59E0B',
  mediumBg: 'rgba(245,158,11,0.15)',
  low: '#10B981',
  lowBg: 'rgba(16,185,129,0.15)',

  // UI
  border: 'rgba(255,255,255,0.08)',
  divider: 'rgba(255,255,255,0.05)',
  white: '#FFFFFF',
  error: '#EF4444',
  success: '#10B981',
  overlay: 'rgba(0,0,0,0.7)',
};

export const STATUS_CONFIG = {
  pending: { label: 'Pending', color: colors.pending, bg: colors.pendingBg, icon: '⏳' },
  'in-progress': { label: 'In Progress', color: colors.inProgress, bg: colors.inProgressBg, icon: '🔄' },
  completed: { label: 'Completed', color: colors.completed, bg: colors.completedBg, icon: '✅' },
};

export const PRIORITY_CONFIG = {
  high: { label: 'High', color: colors.high, bg: colors.highBg },
  medium: { label: 'Medium', color: colors.medium, bg: colors.mediumBg },
  low: { label: 'Low', color: colors.low, bg: colors.lowBg },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};
