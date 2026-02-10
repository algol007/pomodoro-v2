export type SessionType = 'work' | 'short_break' | 'long_break';

export type TimerStatus = 'idle' | 'running' | 'paused';

export interface PomodoroSession {
  id: string;
  user_id: string;
  session_type: SessionType;
  duration_minutes: number;
  completed_at: string;
  created_at: string;
}

export interface UserSettings {
  id: string;
  user_id: string;
  theme: string;
  work_duration: number;
  short_break_duration: number;
  long_break_duration: number;
  sessions_until_long_break: number;
  updated_at: string;
  created_at: string;
}

export interface Theme {
  name: string;
  displayName: string;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textSecondary: string;
    success: string;
    warning: string;
    error: string;
    accent: string;
  };
  gradient: string[];
}
