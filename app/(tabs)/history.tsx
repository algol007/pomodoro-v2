import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/lib/supabase';
import { PomodoroSession } from '@/types/pomodoro';
import { Clock, Target, TrendingUp } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

export default function HistoryScreen() {
  const { theme } = useTheme();
  const [sessions, setSessions] = useState<PomodoroSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalMinutes: 0,
    todaySessions: 0,
    weekSessions: 0,
  });

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data, error } = await supabase
          .from('pomodoro_sessions')
          .select('*')
          .eq('user_id', user.id)
          .eq('session_type', 'work')
          .order('completed_at', { ascending: false })
          .limit(50);

        if (data && !error) {
          setSessions(data);
          calculateStats(data);
        }
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (sessionData: PomodoroSession[]) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todaySessions = sessionData.filter(
      (s) => new Date(s.completed_at) >= today,
    ).length;
    const weekSessions = sessionData.filter(
      (s) => new Date(s.completed_at) >= weekAgo,
    ).length;
    const totalMinutes = sessionData.reduce(
      (sum, s) => sum + s.duration_minutes,
      0,
    );

    setStats({
      totalSessions: sessionData.length,
      totalMinutes,
      todaySessions,
      weekSessions,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <LinearGradient
        colors={[theme.colors.background, theme.colors.surface]}
        style={styles.container}
      >
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.surface]}
      style={styles.container}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
      >
        <Text style={[styles.title, { color: theme.colors.text }]}>
          Statistics
        </Text>

        <View style={styles.statsGrid}>
          <View
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
          >
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: theme.colors.primary + '20' },
              ]}
            >
              <Target size={24} color={theme.colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {stats.todaySessions}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Today
            </Text>
          </View>

          <View
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
          >
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: theme.colors.accent + '20' },
              ]}
            >
              <TrendingUp size={24} color={theme.colors.accent} />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {stats.weekSessions}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              This Week
            </Text>
          </View>

          <View
            style={[styles.statCard, { backgroundColor: theme.colors.surface }]}
          >
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: theme.colors.success + '20' },
              ]}
            >
              <Clock size={24} color={theme.colors.success} />
            </View>
            <Text style={[styles.statValue, { color: theme.colors.text }]}>
              {stats.totalMinutes}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Total Minutes
            </Text>
          </View>
        </View>

        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
          Recent Sessions
        </Text>

        {sessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text
              style={[styles.emptyText, { color: theme.colors.textSecondary }]}
            >
              No sessions yet. Start your first Pomodoro!
            </Text>
          </View>
        ) : (
          <View style={styles.sessionsList}>
            {sessions.map((session) => (
              <View
                key={session.id}
                style={[
                  styles.sessionCard,
                  { backgroundColor: theme.colors.surface },
                ]}
              >
                <View style={styles.sessionInfo}>
                  <Text
                    style={[styles.sessionDate, { color: theme.colors.text }]}
                  >
                    {formatDate(session.completed_at)}
                  </Text>
                  <Text
                    style={[
                      styles.sessionTime,
                      { color: theme.colors.textSecondary },
                    ]}
                  >
                    {formatTime(session.completed_at)}
                  </Text>
                </View>
                <View
                  style={[
                    styles.sessionBadge,
                    { backgroundColor: theme.colors.primary + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.sessionDuration,
                      { color: theme.colors.primary },
                    ]}
                  >
                    {session.duration_minutes} min
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  sessionsList: {
    gap: 12,
  },
  sessionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  sessionInfo: {
    flex: 1,
  },
  sessionDate: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  sessionTime: {
    fontSize: 14,
  },
  sessionBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sessionDuration: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});
