import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTimer } from '@/hooks/useTimer';
import { useTheme } from '@/contexts/ThemeContext';
import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import { useEffect } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

export default function TimerScreen() {
  const { theme } = useTheme();
  const {
    sessionType,
    timeLeft,
    status,
    completedSessions,
    start,
    pause,
    reset,
    skipSession,
    formatTime,
    progress,
  } = useTimer();

  const scale = useSharedValue(1);
  const progressAnim = useSharedValue(0);

  useEffect(() => {
    progressAnim.value = withTiming(progress, { duration: 300 });
  }, [progress]);

  useEffect(() => {
    if (status === 'running') {
      scale.value = withSpring(1.05);
    } else {
      scale.value = withSpring(1);
    }
  }, [status]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const getSessionTitle = () => {
    switch (sessionType) {
      case 'work':
        return 'Focus Time';
      case 'short_break':
        return 'Short Break';
      case 'long_break':
        return 'Long Break';
    }
  };

  return (
    <LinearGradient
      colors={[theme.colors.background, theme.colors.surface]}
      style={styles.container}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.sessionTitle, { color: theme.colors.text }]}>
            {getSessionTitle()}
          </Text>
          <Text
            style={[
              styles.sessionCounter,
              { color: theme.colors.textSecondary },
            ]}
          >
            Session {completedSessions + 1}
          </Text>
        </View>

        <Animated.View style={[styles.timerContainer, animatedStyle]}>
          <View
            style={[styles.progressRing, { borderColor: theme.colors.surface }]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  borderColor: theme.colors.primary,
                  borderWidth: 8,
                  transform: [{ rotate: `${progress * 360}deg` }],
                },
              ]}
            />
            <View
              style={[
                styles.timerInner,
                { backgroundColor: theme.colors.surface },
              ]}
            >
              <Text style={[styles.timerText, { color: theme.colors.text }]}>
                {formatTime(timeLeft)}
              </Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: theme.colors.surface },
            ]}
            onPress={reset}
          >
            <RotateCcw size={28} color={theme.colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.mainButton,
              { backgroundColor: theme.colors.primary },
            ]}
            onPress={status === 'running' ? pause : start}
          >
            {status === 'running' ? (
              <Pause size={36} color="#FFFFFF" />
            ) : (
              <Play size={36} color="#FFFFFF" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.controlButton,
              { backgroundColor: theme.colors.surface },
            ]}
            onPress={skipSession}
          >
            <SkipForward size={28} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.colors.primary }]}>
              {completedSessions}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Completed
            </Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={[styles.statValue, { color: theme.colors.accent }]}>
              {Math.floor(completedSessions * 25)}
            </Text>
            <Text
              style={[styles.statLabel, { color: theme.colors.textSecondary }]}
            >
              Minutes
            </Text>
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  sessionTitle: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  sessionCounter: {
    fontSize: 16,
    fontWeight: '500',
  },
  timerContainer: {
    alignItems: 'center',
    marginBottom: 64,
  },
  progressRing: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  progressFill: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    borderLeftColor: 'transparent',
    borderTopColor: 'transparent',
  },
  timerInner: {
    width: 240,
    height: 240,
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  timerText: {
    fontSize: 64,
    fontWeight: '700',
    letterSpacing: -2,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    marginBottom: 48,
  },
  mainButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 32,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#334155',
  },
});
