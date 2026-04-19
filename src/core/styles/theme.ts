export const theme = {
  colors: {
    primary: '#1A365D',
    primaryForeground: '#FFFFFF',
    secondary: '#EBF0F6',
    secondaryForeground: '#1A365D',
    // 80/20 Color Rule: 80% Neutrals
    background: '#F8FAFC',
    foreground: '#0F172A',
    muted: '#F1F5F9',
    mutedForeground: '#475569',
    border: '#E2E8F0',
    
    // Semantic Status Colors (Reserve strictly for status)
    status: {
      success: '#10B981', // Green
      error: '#EF4444',   // Red
      warning: '#F59E0B', // Amber
      info: '#1A365D',    // Navy Blue
    },

    // Premium Dark variant (Sidebar uses this)
    dark: {
      background: '#1A365D',
      foreground: '#FFFFFF',
      muted: '#2A4A7F',
      mutedForeground: '#EBF0F6',
      border: 'rgba(255, 255, 255, 0.1)',
      accent: '#FFFFFF',
    },
    
    // Palette remains available for specific refinements
    gray: {
      50: '#F9FAFB',
      100: '#F3F4F6',
      200: '#E5E7EB',
      300: '#D1D5DB',
      400: '#9CA3AF',
      500: '#6B7280',
      600: '#4B5563',
      700: '#374151',
      800: '#1F2937',
      900: '#111827',
    },
    slate: {
      50: '#F8FAFC',
      100: '#F1F5F9',
      200: '#E2E8F0',
      300: '#CBD5E1',
      400: '#94A3B8',
      500: '#64748B',
      600: '#475569',
      700: '#334155',
      800: '#1E293B',
      900: '#0F172A',
    },
    emerald: {
      50: '#ECFDF5',
      100: '#D1FAE5',
      200: '#A7F3D0',
      300: '#6EE7B7',
      400: '#34D399',
      500: '#10B981',
      600: '#059669',
      700: '#047857',
      800: '#065F46',
      900: '#064E3B',
    },
    blue: {
      50: '#EFF6FF',
      100: '#DBEAFE',
      200: '#BFDBFE',
      300: '#93C5FD',
      400: '#60A5FA',
      500: '#3B82F6',
      600: '#2563EB',
      700: '#1D4ED8',
      800: '#1E40AF',
      900: '#1E3A8A',
    },
    red: {
      50: '#FEF2F2',
      100: '#FEE2E2',
      200: '#FECACA',
      300: '#FCA5A5',
      400: '#F87171',
      500: '#EF4444',
      600: '#DC2626',
      700: '#B91C1C',
      800: '#991B1B',
      900: '#7F1D1D',
    },
    orange: {
      50: '#FFF7ED',
      100: '#FFEDD5',
      200: '#FED7AA',
      300: '#FDBA74',
      400: '#FB923C',
      500: '#F97316',
      600: '#EA580C',
      700: '#C2410C',
      800: '#9A3412',
      900: '#7C2D12',
    },
    card: '#FFFFFF',
    white: '#FFFFFF',
    black: '#0F172A',
    transparent: 'transparent',
    overlay: 'rgba(15, 23, 42, 0.4)',
    glassBackground: 'rgba(255, 255, 255, 0.95)',
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    full: '9999px',
  },
  typography: {
    fontFamily: '"Inter", ui-sans-serif, system-ui, sans-serif',
    monoFamily: '"JetBrains Mono", ui-monospace, monospace',
    fontSize: '16px',
    fontWeight: {
      normal: 400,
      medium: 500,
      semibold: 600,
      bold: 700,
    }
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(26, 54, 93, 0.05)',
    md: '0 4px 6px -1px rgba(26, 54, 93, 0.1), 0 2px 4px -1px rgba(26, 54, 93, 0.06)',
    lg: '0 10px 15px -3px rgba(26, 54, 93, 0.1), 0 4px 6px -4px rgba(26, 54, 93, 0.1)',
    xl: '0 20px 25px -5px rgba(26, 54, 93, 0.15), 0 10px 10px -5px rgba(26, 54, 93, 0.04)',
  },
  transitions: {
    default: 'all 0.2s ease',
    fast: 'all 0.1s ease',
  }
};

export type Theme = typeof theme;
