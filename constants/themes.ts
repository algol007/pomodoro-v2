import { Theme } from '@/types/pomodoro';

export const THEMES: Record<string, Theme> = {
  ocean: {
    name: 'ocean',
    displayName: 'Ocean',
    colors: {
      primary: '#0EA5E9',
      secondary: '#06B6D4',
      background: '#0C1222',
      surface: '#1E293B',
      text: '#F1F5F9',
      textSecondary: '#94A3B8',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#EF4444',
      accent: '#06B6D4',
    },
    gradient: ['#0EA5E9', '#06B6D4'],
  },
  sunset: {
    name: 'sunset',
    displayName: 'Sunset',
    colors: {
      primary: '#F97316',
      secondary: '#FB923C',
      background: '#1C1917',
      surface: '#292524',
      text: '#FAFAF9',
      textSecondary: '#A8A29E',
      success: '#10B981',
      warning: '#FBBF24',
      error: '#DC2626',
      accent: '#FB923C',
    },
    gradient: ['#F97316', '#FB923C'],
  },
  forest: {
    name: 'forest',
    displayName: 'Forest',
    colors: {
      primary: '#10B981',
      secondary: '#34D399',
      background: '#0F1F15',
      surface: '#1F2937',
      text: '#ECFDF5',
      textSecondary: '#9CA3AF',
      success: '#22C55E',
      warning: '#FBBF24',
      error: '#DC2626',
      accent: '#34D399',
    },
    gradient: ['#10B981', '#34D399'],
  },
  lavender: {
    name: 'lavender',
    displayName: 'Lavender',
    colors: {
      primary: '#A78BFA',
      secondary: '#C4B5FD',
      background: '#1A1625',
      surface: '#2E2438',
      text: '#FAF5FF',
      textSecondary: '#A78BFA',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#F43F5E',
      accent: '#C4B5FD',
    },
    gradient: ['#A78BFA', '#C4B5FD'],
  },
  rose: {
    name: 'rose',
    displayName: 'Rose',
    colors: {
      primary: '#F43F5E',
      secondary: '#FB7185',
      background: '#1F1315',
      surface: '#2D1B20',
      text: '#FFF1F2',
      textSecondary: '#FDA4AF',
      success: '#10B981',
      warning: '#F59E0B',
      error: '#DC2626',
      accent: '#FB7185',
    },
    gradient: ['#F43F5E', '#FB7185'],
  },
};

export const DEFAULT_WORK_DURATION = 25;
export const DEFAULT_SHORT_BREAK_DURATION = 5;
export const DEFAULT_LONG_BREAK_DURATION = 15;
export const DEFAULT_SESSIONS_UNTIL_LONG_BREAK = 4;
