export type AccentColor = {
  title: string;
  accent: string;
  accentText: string;
};

export const accentColors: AccentColor[] = [
  { title: 'Red', accent: '#ED4242', accentText: 'white' },
  { title: 'Carrot', accent: '#ED9B42', accentText: 'black' },
  { title: 'Yellow', accent: '#EDCE42', accentText: 'black' },
  { title: 'Green', accent: '#70ED42', accentText: 'black' },
  { title: 'Aqua', accent: '#42EDB1', accentText: 'black' },
  { title: 'Default', accent: '#4361EE', accentText: 'white' },
  { title: 'Purple', accent: '#9242ED', accentText: 'white' },
  { title: 'Rose', accent: '#ED42C2', accentText: 'white' },
];

export interface Theme {
  type: 'light' | 'dark';
  colors: {
    // Core colors from web version
    body: string;
    text: string;
    textLight: string;
    border: string;
    boxShadow: string;
    background: string;
    
    // Button colors from web
    buttonLight: string;
    buttonMed: string;
    buttonMedGradient: string;
    darkBg: string;
    
    // Status colors
    danger: string;
    success: string;
    warning: string;
    info: string;
    
    // Accent system
    accent: string;
    accentText: string;
    
    // React Navigation compatibility
    primary: string;
    card: string;
    notification: string;
    
    // Additional mobile-specific colors
    shadow: string;
    overlay: string;
    surface: string;
    surfaceVariant: string;
    outline: string;
    onSurface: string;
    onSurfaceVariant: string;
    
    // Web-specific gradients as solid colors for RN
    backgroundSolid: string;
    medOpacity: string;
    navBgOpacity: string;
    
    // Gradient color arrays for LinearGradient (matching web exactly)
    profileGradient: string[];
    backgroundGradient: string[];
  };
  spacing: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
  };
  borderRadius: {
    sm: number;
    md: number;
    lg: number;
    xl: number;
  };
  fontSize: {
    xs: number;
    sm: number;
    md: number;
    lg: number;
    xl: number;
    xxl: number;
    xxxl: number;
    huge: number;
  };
  fontWeight: {
    light: string;
    normal: string;
    medium: string;
    semibold: string;
    bold: string;
  };
  letterSpacing: {
    tight: number;
    normal: number;
    wide: number;
    wider: number;
  };
}

export const lightTheme: Theme = {
  type: 'light',
  colors: {
    // Core colors from web version - exact match
    body: '#F5F5FF',
    text: '#0A0A0A',
    textLight: '#414141',
    border: '#BBBBC6',
    boxShadow: '#A0A0A9',
    background: '#F5F5FF', // Will use gradient in components
    
    // Button colors from web - exact match
    buttonLight: '#E4E4EF',
    buttonMed: '#DBDBE7',
    buttonMedGradient: '#DDDDEB', // Approximation of gradient
    darkBg: '#DBDBE5',
    
    // Status colors - exact match
    danger: '#DC3545',
    success: '#28A745',
    warning: '#FFC107',
    info: '#17A2B8',
    
    // Accent system - exact match
    accent: '#4361EE',
    accentText: '#FFFFFF',
    
    // React Navigation compatibility
    primary: '#4361EE',
    card: '#FFFFFF',
    notification: '#4361EE',
    
    // Additional mobile-specific colors
    shadow: '#A0A0A9',
    overlay: 'rgba(150, 150, 150, 0.4)',
    surface: '#E9E9F3', // Slightly lighter than buttonMed
    surfaceVariant: '#E4E4EF',
    outline: '#BBBBC6',
    onSurface: '#0A0A0A',
    onSurfaceVariant: '#414141',
    
    // Opacity colors for overlays
    backgroundSolid: '#EBEDF5',
    medOpacity: 'rgba(219, 219, 231, 0.8)',
    navBgOpacity: 'rgba(245, 245, 255, 0.9)',
    
    // Gradient color arrays for LinearGradient (matching web exactly)
    profileGradient: ['#DBDBE7', '#DDDDEB'], // buttonMed to buttonMedGradient
    backgroundGradient: ['#E9E9F3', '#EBEBB5'], // background gradient
  },
  spacing: {
    xs: 4,    // 0.25rem
    sm: 8,    // 0.5rem  
    md: 12,   // 0.75rem
    lg: 16,   // 1rem
    xl: 24,   // 1.5rem
    xxl: 32,  // 2rem
  },
  borderRadius: {
    sm: 3,    // Small elements from web
    md: 5,    // Standard from web
    lg: 10,   // Large containers from web
    xl: 15,   // Extra large
  },
  fontSize: {
    xs: 10,   // 0.6rem - small labels
    sm: 12,   // 0.75rem - buttons, secondary text
    md: 14,   // 0.875rem - body text
    lg: 16,   // 1rem - standard text
    xl: 18,   // 1.125rem - headings
    xxl: 22,  // 1.375rem - large numbers/stats
    xxxl: 28, // 1.75rem - large headings
    huge: 34, // 2.125rem - profile username (exact web match)
  },
  fontWeight: {
    light: '200' as const,
    normal: '300' as const,
    medium: '400' as const,
    semibold: '500' as const,
    bold: '600' as const,
  },
  letterSpacing: {
    tight: -0.025, // Slight negative spacing
    normal: 0,     // No spacing
    wide: 0.04,    // Web uses 0.04em for many elements
    wider: 0.5,    // Caps/labels spacing
  },
};

export const darkTheme: Theme = {
  type: 'dark',
  colors: {
    // Core colors from web version - exact match
    body: '#20222C',
    text: '#FAFAFA',
    textLight: '#999999',
    border: '#3C3E41',
    boxShadow: '#111111',
    background: '#20222C', // Will use gradient in components
    
    // Button colors from web - exact match
    buttonLight: '#4B4B4B',
    buttonMed: '#36373C',
    buttonMedGradient: '#343641', // Approximation of gradient
    darkBg: '#1D1F28',
    
    // Status colors - exact match
    danger: '#DC3545',
    success: '#28A745',
    warning: '#FFC107',
    info: '#17A2B8',
    
    // Accent system - exact match
    accent: '#4361EE',
    accentText: '#FFFFFF',
    
    // React Navigation compatibility
    primary: '#4361EE',
    card: '#2A2D3A',
    notification: '#4361EE',
    
    // Additional mobile-specific colors
    shadow: '#111111',
    overlay: 'rgba(0, 0, 0, 0.4)',
    surface: '#27282E', // Darker version
    surfaceVariant: '#36373C',
    outline: '#3C3E41',
    onSurface: '#FAFAFA',
    onSurfaceVariant: '#999999',
    
    // Opacity colors for overlays
    backgroundSolid: '#26282D',
    medOpacity: 'rgba(54, 55, 60, 0.8)',
    navBgOpacity: 'rgba(32, 34, 44, 0.9)',
    
    // Gradient color arrays for LinearGradient (matching web exactly)
    profileGradient: ['#36373C', '#343641'], // buttonMed to buttonMedGradient
    backgroundGradient: ['#27282E', '#26282D'], // background gradient
  },
  spacing: {
    xs: 4,    // 0.25rem
    sm: 8,    // 0.5rem  
    md: 12,   // 0.75rem
    lg: 16,   // 1rem
    xl: 24,   // 1.5rem
    xxl: 32,  // 2rem
  },
  borderRadius: {
    sm: 3,    // Small elements from web
    md: 5,    // Standard from web
    lg: 10,   // Large containers from web
    xl: 15,   // Extra large
  },
  fontSize: {
    xs: 10,   // 0.6rem - small labels
    sm: 12,   // 0.75rem - buttons, secondary text
    md: 14,   // 0.875rem - body text
    lg: 16,   // 1rem - standard text
    xl: 18,   // 1.125rem - headings
    xxl: 22,  // 1.375rem - large numbers/stats
    xxxl: 28, // 1.75rem - large headings
    huge: 34, // 2.125rem - profile username (exact web match)
  },
  fontWeight: {
    light: '200' as const,
    normal: '300' as const,
    medium: '400' as const,
    semibold: '500' as const,
    bold: '600' as const,
  },
  letterSpacing: {
    tight: -0.025, // Slight negative spacing
    normal: 0,     // No spacing
    wide: 0.04,    // Web uses 0.04em for many elements
    wider: 0.5,    // Caps/labels spacing
  },
};