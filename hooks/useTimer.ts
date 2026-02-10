import { useState, useEffect, useRef, useCallback } from 'react';
import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { SessionType, TimerStatus } from '@/types/pomodoro';
import { supabase } from '@/lib/supabase';
import {
  DEFAULT_WORK_DURATION,
  DEFAULT_SHORT_BREAK_DURATION,
  DEFAULT_LONG_BREAK_DURATION,
  DEFAULT_SESSIONS_UNTIL_LONG_BREAK,
} from '@/constants/themes';

export function useTimer() {
  const [sessionType, setSessionType] = useState<SessionType>('work');
  const [timeLeft, setTimeLeft] = useState(DEFAULT_WORK_DURATION * 60);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [completedSessions, setCompletedSessions] = useState(0);
  const [settings, setSettings] = useState({
    workDuration: DEFAULT_WORK_DURATION,
    shortBreakDuration: DEFAULT_SHORT_BREAK_DURATION,
    longBreakDuration: DEFAULT_LONG_BREAK_DURATION,
    sessionsUntilLongBreak: DEFAULT_SESSIONS_UNTIL_LONG_BREAK,
  });

  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  useEffect(() => {
    if (status === 'running') {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleSessionComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [status]);

  const loadSettings = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('user_settings')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();

        if (data && !error) {
          setSettings({
            workDuration: data.work_duration,
            shortBreakDuration: data.short_break_duration,
            longBreakDuration: data.long_break_duration,
            sessionsUntilLongBreak: data.sessions_until_long_break,
          });
          setTimeLeft(data.work_duration * 60);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const handleSessionComplete = async () => {
    setStatus('idle');

    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }

    const duration =
      sessionType === 'work'
        ? settings.workDuration
        : sessionType === 'short_break'
          ? settings.shortBreakDuration
          : settings.longBreakDuration;

    await saveSession(sessionType, duration);

    if (sessionType === 'work') {
      const newCompletedSessions = completedSessions + 1;
      setCompletedSessions(newCompletedSessions);

      if (newCompletedSessions % settings.sessionsUntilLongBreak === 0) {
        setSessionType('long_break');
        setTimeLeft(settings.longBreakDuration * 60);
      } else {
        setSessionType('short_break');
        setTimeLeft(settings.shortBreakDuration * 60);
      }
    } else {
      setSessionType('work');
      setTimeLeft(settings.workDuration * 60);
    }
  };

  const saveSession = async (type: SessionType, duration: number) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('pomodoro_sessions').insert({
          user_id: user.id,
          session_type: type,
          duration_minutes: duration,
          completed_at: new Date().toISOString(),
        });
      }
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const start = useCallback(() => {
    setStatus('running');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const pause = useCallback(() => {
    setStatus('paused');
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    const duration =
      sessionType === 'work'
        ? settings.workDuration
        : sessionType === 'short_break'
          ? settings.shortBreakDuration
          : settings.longBreakDuration;
    setTimeLeft(duration * 60);
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [sessionType, settings]);

  const skipSession = useCallback(() => {
    setStatus('idle');
    if (sessionType === 'work') {
      const newCompletedSessions = completedSessions + 1;
      setCompletedSessions(newCompletedSessions);

      if (newCompletedSessions % settings.sessionsUntilLongBreak === 0) {
        setSessionType('long_break');
        setTimeLeft(settings.longBreakDuration * 60);
      } else {
        setSessionType('short_break');
        setTimeLeft(settings.shortBreakDuration * 60);
      }
    } else {
      setSessionType('work');
      setTimeLeft(settings.workDuration * 60);
    }
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  }, [sessionType, completedSessions, settings]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = (() => {
    const totalSeconds =
      sessionType === 'work'
        ? settings.workDuration * 60
        : sessionType === 'short_break'
          ? settings.shortBreakDuration * 60
          : settings.longBreakDuration * 60;
    return 1 - timeLeft / totalSeconds;
  })();

  return {
    sessionType,
    timeLeft,
    status,
    completedSessions,
    settings,
    start,
    pause,
    reset,
    skipSession,
    formatTime,
    progress,
  };
}
