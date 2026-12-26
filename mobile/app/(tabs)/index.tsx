import { useRouter } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import TabScreen from '@/components/ui/TabScreen';
import { colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';

const FEATURES = [
  {
    title: 'AI-Powered Quiz Generation',
    text: 'Simply enter a topic, and our AI creates relevant quiz questions instantly.',
  },
  {
    title: 'Multiple Topics',
    text: 'Create quizzes on any subject - from science and history to programming and literature.',
  },
  {
    title: 'Track Progress',
    text: 'Monitor your scores and see detailed results with performance analytics after each quiz.',
  },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const animationWidth = Math.min(width - 40, 420);

  return (
    <TabScreen>
      <View style={styles.hero}>
        <Text style={styles.streak}>{user?.profile.streak ?? 0}🔥 day Streaks</Text>
        <Text style={styles.badge}>AI generated Quizzes</Text>
        <Text style={styles.heroTitle}>Master the art of Multiple choice questions</Text>
        <Text style={styles.subtitle}>
          Generate custom quizzes from any topic. Test your knowledge, track your progress, and
          learn faster with Quizicular.
        </Text>
        <LottieAnimation
          animationData={require('@/assets/animations/STUDENT.json')}
          width={animationWidth}
          height={animationWidth * 0.8}
        />
        <View style={styles.buttons}>
          <CustomButton
            title="Generate quiz"
            color="black"
            onPress={() => router.push('/quiz-config')}
          />
        </View>
        <Text style={styles.info}>• No credit card required</Text>
        <Text style={styles.info}>• AI powered quiz generation</Text>
      </View>

      <View style={styles.features}>
        <Text style={styles.sectionTitle}>Everything you need to excel</Text>
        <Text style={styles.subtitle}>
          Powerful features designed to make learning engaging and effective
        </Text>
        {FEATURES.map(({ title, text }) => (
          <View key={title} style={styles.feature}>
            <Text style={styles.featureTitle}>{title}</Text>
            <Text style={styles.featureText}>{text}</Text>
          </View>
        ))}
      </View>

    </TabScreen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center' },
  streak: { marginBottom: 10, fontSize: 16, fontWeight: '600', color: '#333333' },
  badge: {
    marginBottom: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#f3e8ff',
    fontSize: 15,
    color: '#a855c7',
  },
  heroTitle: {
    fontSize: 30,
    lineHeight: 37,
    fontWeight: '700',
    textAlign: 'center',
    color: 'black',
  },
  subtitle: {
    maxWidth: 480,
    marginTop: 12,
    marginBottom: 20,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    color: colors.muted,
  },
  buttons: { alignSelf: 'center', width: '100%', maxWidth: 280, gap: 14, marginVertical: 20 },
  info: { marginVertical: 3, fontSize: 14, color: colors.muted },
  features: { alignItems: 'center', marginTop: 40 },
  sectionTitle: { fontSize: 27, fontWeight: '700', textAlign: 'center', color: '#2c2c2c' },
  feature: {
    alignSelf: 'stretch',
    marginBottom: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 15,
    backgroundColor: 'white',
    boxShadow: '0 4px 15px rgba(0, 0, 0, 0.08)',
  },
  featureTitle: { marginBottom: 8, fontSize: 19, fontWeight: '600', color: '#2c2c2c' },
  featureText: { fontSize: 15, lineHeight: 23, color: colors.muted },
});
