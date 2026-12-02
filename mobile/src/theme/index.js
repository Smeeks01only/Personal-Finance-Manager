export const lightColors = {
    bgPrimary: '#f8fafc',
    bgSecondary: '#ffffff',
    bgTertiary: '#f1f5f9',
    bgCard: '#ffffff',

    textPrimary: '#0f172a',
    textSecondary: '#64748b',
    textTertiary: '#94a3b8',
    textOnAccent: '#ffffff',

    borderColor: '#e2e8f0',
    hoverBg: '#f1f5f9',
    modalOverlay: 'rgba(0, 0, 0, 0.5)',

    accentPrimary: '#3b82f6',
    accentSecondary: '#8b5cf6',
    accentHover: '#2563eb',

    success: '#10b981',
    successBg: 'rgba(16, 185, 129, 0.1)',
    danger: '#ef4444',
    dangerBg: 'rgba(239, 68, 68, 0.1)',
    warning: '#f59e0b',
    warningBg: 'rgba(245, 158, 11, 0.1)',
    info: '#3b82f6',
    infoBg: 'rgba(59, 130, 246, 0.1)',

    chartPalette: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
    incomePalette: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'],
};

export const darkColors = {
    bgPrimary: '#000000',
    bgSecondary: '#0a0a0a',
    bgTertiary: '#171717',
    bgCard: '#0f0f0f',

    textPrimary: '#f8fafc',
    textSecondary: '#94a3b8',
    textTertiary: '#64748b',
    textOnAccent: '#ffffff',

    borderColor: '#262626',
    hoverBg: '#171717',
    modalOverlay: 'rgba(0, 0, 0, 0.75)',

    accentPrimary: '#3b82f6',
    accentSecondary: '#8b5cf6',
    accentHover: '#60a5fa',

    success: '#10b981',
    successBg: 'rgba(16, 185, 129, 0.15)',
    danger: '#ef4444',
    dangerBg: 'rgba(239, 68, 68, 0.15)',
    warning: '#f59e0b',
    warningBg: 'rgba(245, 158, 11, 0.15)',
    info: '#3b82f6',
    infoBg: 'rgba(59, 130, 246, 0.15)',

    chartPalette: ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'],
    incomePalette: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'],
};

export const createTheme = (colors = lightColors) => ({
    colors,
    radius: {
        sm: 6,
        md: 8,
        lg: 12,
        xl: 16,
        full: 9999,
    },
    shadows: {
        sm: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
        },
        md: {
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            elevation: 4,
        },
    },
});

export const theme = createTheme(lightColors);
