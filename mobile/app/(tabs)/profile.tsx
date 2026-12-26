import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import QuizTable from '@/components/profile/QuizTable';
import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import TabScreen from '@/components/ui/TabScreen';
import { useAuth } from '@/context/AuthContext';
import QuizApi, { type QuizAttempt } from '@/scripts/QuizApi';

export default function ProfileScreen() {
  const { user, refreshUser, logout } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizAttempt[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const loadQuizzes = useCallback(async () => {
    try {
      setQuizzes(await QuizApi.getUserQuizzes());
      setStatus('ready');
    } catch {
      setStatus('failed');
    }
  }, []);

  // Reload whenever the tab is opened.
  useFocusEffect(
    useCallback(() => {
      loadQuizzes();
    }, [loadQuizzes])
  );

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout(); // the root layout then switches to the login screen
    } catch (error) {
      console.warn('Logout failed:', error);
    }
  }

  if (!user) return null; // logging out

  const emptyMessage =
    status === 'loading'
      ? 'Loading your quizzes...'
      : status === 'failed'
        ? 'Could not load your quizzes. Pull down to try again.'
        : 'No quizzes yet.';

  return (
    <TabScreen onRefresh={() => Promise.all([refreshUser(), loadQuizzes()])}>
      <LottieAnimation
        animationData={require('@/assets/animations/new_man_1.json')}
        width={190}
        height={190}
        loop={false}
        playOnClick
      />
      <Text style={styles.name}>
        {user.first_name} {user.last_name}
      </Text>
      <Text style={styles.subtitle}>Bonus Booster, 24 lv</Text>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <LottieAnimation
            animationData={require('@/assets/animations/streak-animation.json')}
            width={30}
            height={30}
            loop={false}
            playOnClick
          />
          <Text style={styles.statValue}>{user.profile.streak}</Text>
          <Text style={styles.statLabel}>Quiz Streak(s)</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>⭐</Text>
          <Text style={styles.statValue}>{user.profile.total_score}</Text>
          <Text style={styles.statLabel}>Total Score</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statIcon}>✅</Text>
          <Text style={styles.statValue}>{user.profile.quizzes_completed}</Text>
          <Text style={styles.statLabel}>Quizzes Completed</Text>
        </View>
      </View>

      <CustomButton
        title={isLoggingOut ? 'Logging out...' : 'Logout'}
        color="outline"
        disabled={isLoggingOut}
        onPress={handleLogout}
        style={styles.logout}
      />

      <QuizTable quizzes={quizzes} emptyMessage={emptyMessage} />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  logout: { marginBottom: 16 },
  name: { fontSize: 28, fontWeight: '800', textAlign: 'center', color: '#141a28' },
  subtitle: {
    marginTop: 6,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
    color: 'rgba(20, 26, 40, 0.5)',
  },
  stats: { flexDirection: 'row', gap: 8, marginVertical: 20 },
  stat: { flex: 1, alignItems: 'center' },
  statIcon: { height: 30, fontSize: 20, lineHeight: 30 },
  statValue: { marginTop: 4, fontSize: 20, fontWeight: '900', color: '#141a28' },
  statLabel: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
    color: 'rgba(20, 26, 40, 0.55)',
  },
});
