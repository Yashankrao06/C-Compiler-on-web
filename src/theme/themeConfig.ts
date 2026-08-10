export type ThemeId = 'slate' | 'black' | 'amber' | 'blue' | 'red' | 'light' | 'custom';

export interface CustomThemeColors {
  accentColor: string;
  bgApp: string;
  bgPanel: string;
  bgSidebar: string;
  textColor: string;
  borderColor: string;
}

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  isLight?: boolean;
  colorSwatch: string; // CSS color for the preview swatch
  bgApp: string;
  bgPanel: string;
  bgSidebar: string;
  borderColor: string;
  textPrimary: string;
  textSecondary: string;
  accentColor: string;
  accentHover: string;
  terminalBg: string;
  terminalFg: string;
  monacoBase: 'vs-dark' | 'vs';
}

export const PRESET_THEMES: Record<Exclude<ThemeId, 'custom'>, ThemeConfig> = {
  slate: {
    id: 'slate',
    name: 'Slate Dark (Default)',
    colorSwatch: '#10b981',
    bgApp: '#0d0e12',
    bgPanel: '#13151c',
    bgSidebar: '#090a0d',
    borderColor: '#1f222e',
    textPrimary: '#f4f4f5',
    textSecondary: '#a1a1aa',
    accentColor: '#10b981',
    accentHover: '#059669',
    terminalBg: '#090a0d',
    terminalFg: '#e4e4e7',
    monacoBase: 'vs-dark'
  },
  black: {
    id: 'black',
    name: 'OLED Pitch Black',
    colorSwatch: '#22c55e',
    bgApp: '#000000',
    bgPanel: '#09090b',
    bgSidebar: '#050505',
    borderColor: '#18181b',
    textPrimary: '#ffffff',
    textSecondary: '#a1a1aa',
    accentColor: '#22c55e',
    accentHover: '#16a34a',
    terminalBg: '#000000',
    terminalFg: '#ffffff',
    monacoBase: 'vs-dark'
  },
  amber: {
    id: 'amber',
    name: 'Warm Amber / Cyberpunk',
    colorSwatch: '#f59e0b',
    bgApp: '#120e0a',
    bgPanel: '#1a140e',
    bgSidebar: '#0d0a07',
    borderColor: '#2e2216',
    textPrimary: '#fef3c7',
    textSecondary: '#d97706',
    accentColor: '#f59e0b',
    accentHover: '#d97706',
    terminalBg: '#0d0a07',
    terminalFg: '#fbbf24',
    monacoBase: 'vs-dark'
  },
  blue: {
    id: 'blue',
    name: 'Cobalt Sapphire',
    colorSwatch: '#3b82f6',
    bgApp: '#0a0f1d',
    bgPanel: '#111827',
    bgSidebar: '#070b16',
    borderColor: '#1f2937',
    textPrimary: '#f0f9ff',
    textSecondary: '#93c5fd',
    accentColor: '#3b82f6',
    accentHover: '#2563eb',
    terminalBg: '#070b16',
    terminalFg: '#e0f2fe',
    monacoBase: 'vs-dark'
  },
  red: {
    id: 'red',
    name: 'Crimson Ruby',
    colorSwatch: '#ef4444',
    bgApp: '#140a0c',
    bgPanel: '#1f1013',
    bgSidebar: '#0d0608',
    borderColor: '#37171d',
    textPrimary: '#fef2f2',
    textSecondary: '#fca5a5',
    accentColor: '#ef4444',
    accentHover: '#dc2626',
    terminalBg: '#0d0608',
    terminalFg: '#fee2e2',
    monacoBase: 'vs-dark'
  },
  light: {
    id: 'light',
    name: 'Studio Light',
    isLight: true,
    colorSwatch: '#2563eb',
    bgApp: '#f4f4f5',
    bgPanel: '#ffffff',
    bgSidebar: '#e4e4e7',
    borderColor: '#d4d4d8',
    textPrimary: '#18181b',
    textSecondary: '#71717a',
    accentColor: '#2563eb',
    accentHover: '#1d4ed8',
    terminalBg: '#ffffff',
    terminalFg: '#18181b',
    monacoBase: 'vs'
  }
};

export function getEffectiveTheme(id: ThemeId, customColors: CustomThemeColors): ThemeConfig {
  if (id === 'custom') {
    return {
      id: 'custom',
      name: 'Custom Color Palette',
      colorSwatch: customColors.accentColor,
      bgApp: customColors.bgApp,
      bgPanel: customColors.bgPanel,
      bgSidebar: customColors.bgSidebar,
      borderColor: customColors.borderColor,
      textPrimary: customColors.textColor,
      textSecondary: customColors.textColor + 'aa',
      accentColor: customColors.accentColor,
      accentHover: customColors.accentColor,
      terminalBg: customColors.bgSidebar,
      terminalFg: customColors.textColor,
      monacoBase: 'vs-dark'
    };
  }
  return PRESET_THEMES[id] || PRESET_THEMES.slate;
}
