export const THEME = {
  colors: {
    // Backgrounds
    background: '#000000',          // Deep cinematic pitch black
    backgroundSecondary: '#050505', // Subtle dark offset
    
    // Surfaces
    surface: '#0A0A0A',             // Dark card/container background
    surfaceElevated: '#121212',     // Elevated dark surface
    surfaceTranslucent: 'rgba(10, 10, 10, 0.8)', // Glassmorphic base
    
    // Borders
    border: '#161616',              // Muted subtle border
    borderHighContrast: '#222222',  // High contrast border for interactive elements
    borderMetallic: 'rgba(197, 160, 89, 0.2)', // Semi-transparent muted gold border
    borderTranslucent: 'rgba(255, 255, 255, 0.03)',
    
    // Typography
    text: '#FFFFFF',                // Primary stark white
    textSecondary: '#8E8E93',       // Secondary muted grey
    textMuted: '#48484A',           // Disabled/inactive dark grey
    textAccent: '#C5A059',          // Accent Muted Metallic Gold
    
    // Accents / States
    gold: '#C5A059',                // Muted Metallic Gold
    goldGlow: 'rgba(197, 160, 89, 0.1)',
    danger: '#E05B5B',              // Crimson Alert
    success: '#34C759',             // Deep Emerald
    
    // Overlay
    overlay: 'rgba(0, 0, 0, 0.9)',
  },
  typography: {
    fonts: {
      serif: 'Georgia',             // Editorial style
      mono: 'monospace',            // Technical condensed style
      sans: 'System',               // Base sans-serif
    },
    sizes: {
      xs: 11,
      sm: 13,
      md: 15,
      lg: 18,
      xl: 20,
      xxl: 24,
      ovrDisplay: 64,               // Overall Rating scale
      xpDisplay: 32,
    },
    weights: {
      regular: '400' as const,
      medium: '500' as const,
      semibold: '600' as const,
      bold: '700' as const,
      heavy: '900' as const,
    },
    letterSpacing: {
      tight: -0.5,
      normal: 0,
      wide: 1.5,
      extraWide: 3.5,
    }
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 36,
  },
  radius: {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    full: 9999,
  },
};
