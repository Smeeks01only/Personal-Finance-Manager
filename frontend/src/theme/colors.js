export const DEFAULT_CATEGORY_COLOR = '#3b82f6';

export const CHART_PALETTE = [
  '#3b82f6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#8b5cf6',
  '#ec4899',
  '#14b8a6',
  '#f97316',
];

export const COLORS = {
  bgPrimary: 'var(--bg-primary)',
  bgSecondary: 'var(--bg-secondary)',
  bgTertiary: 'var(--bg-tertiary)',
  bgCard: 'var(--bg-card)',

  textPrimary: 'var(--text-primary)',
  textSecondary: 'var(--text-secondary)',
  textTertiary: 'var(--text-tertiary)',
  textOnAccent: 'var(--text-on-accent)',

  borderColor: 'var(--border-color)',
  hoverBg: 'var(--hover-bg)',

  accentPrimary: 'var(--accent-primary)',
  accentSecondary: 'var(--accent-secondary)',
  accentHover: 'var(--accent-hover)',

  success: 'var(--success)',
  successBg: 'var(--success-bg)',
  danger: 'var(--danger)',
  dangerBg: 'var(--danger-bg)',
  warning: 'var(--warning)',
  warningBg: 'var(--warning-bg)',
  info: 'var(--info)',
  infoBg: 'var(--info-bg)',

  tipAccent: 'var(--tip-accent)',
  goalBannerBg: 'var(--goal-banner-bg)',
  shadowMd: 'var(--shadow-md)',
};

export const CATEGORY_BADGE_STYLES = [
  { bg: 'var(--badge-red-bg)', color: 'var(--badge-red-text)' },
  { bg: 'var(--badge-orange-bg)', color: 'var(--badge-orange-text)' },
  { bg: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)' },
  { bg: 'var(--badge-pink-bg)', color: 'var(--badge-pink-text)' },
  { bg: 'var(--badge-purple-bg)', color: 'var(--badge-purple-text)' },
];

export const GOAL_STATUS_STYLES = {
  progress: { bg: 'var(--badge-sky-bg)', color: 'var(--badge-sky-text)' },
  completed: { bg: 'var(--badge-green-bg)', color: 'var(--badge-green-text)' },
  default: { bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' },
};

export const GOAL_ICON_PALETTES = {
  laptop: { bg: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)' },
  emergency: { bg: 'var(--badge-green-bg)', color: 'var(--badge-green-text)' },
  travel: { bg: 'var(--badge-purple-bg)', color: 'var(--badge-purple-text)' },
  car: { bg: 'var(--bg-tertiary)', color: 'var(--text-secondary)' },
  home: { bg: 'var(--badge-pink-bg)', color: 'var(--badge-pink-text)' },
  fallbacks: [
    { bg: 'var(--badge-orange-bg)', color: 'var(--badge-orange-text)' },
    { bg: 'var(--badge-blue-bg)', color: 'var(--badge-blue-text)' },
    { bg: 'var(--badge-green-bg)', color: 'var(--badge-green-text)' },
    { bg: 'var(--badge-purple-bg)', color: 'var(--badge-purple-text)' },
  ],
};
