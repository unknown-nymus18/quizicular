import { Link, useRouter } from 'expo-router';
import { useBottomTabBarHeight } from 'expo-router/js-tabs';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';

import SampleQuestion from '@/components/home/SampleQuestion';
import CustomButton from '@/components/ui/CustomButton';
import TabScreen, { TAB_PADDING } from '@/components/ui/TabScreen';
import { fonts } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';

const STEPS = [
  {
    title: 'Pick a topic or upload a file',
    text: "Type anything you're studying, or upload your notes as a .txt, .pdf or .docx file.",
  },
  {
    title: 'Choose how hard to make it',
    text: 'Easy, medium or hard, with 5 to 20 questions. Add a time limit if you want the pressure.',
  },
  {
    title: 'Answer, then review',
    text: 'See your score as soon as you finish, then go back over the questions you missed.',
  },
];

export default function HomeScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const barHeight = useBottomTabBarHeight();
  const [topic, setTopic] = useState('');
  const streak = user?.profile.streak ?? 0;

  // The topic is filled in on the setup screen, where the other options are.
  function createQuiz() {
    const trimmed = topic.trim();
    router.push({ pathname: '/quiz-config', params: trimmed ? { topic: trimmed } : {} });
  }

  return (
    <TabScreen>
      <Text accessibilityRole="header" style={styles.title}>
        Turn any topic into a quiz
      </Text>
      <Text style={styles.lead}>
        Type what you&apos;re studying and get multiple choice questions, written by AI, to test
        yourself with.
      </Text>

      <Text style={styles.label}>What are you studying?</Text>
      <TextInput
        accessibilityLabel="What are you studying?"
        value={topic}
        onChangeText={setTopic}
        onSubmitEditing={createQuiz}
        maxLength={200}
        returnKeyType="go"
        placeholder="Photosynthesis"
        placeholderTextColor={colors.muted}
        style={styles.input}
      />
      <CustomButton title="Create quiz" onPress={createQuiz} />
      <Text style={styles.note}>
        You can also{' '}
        <Link href={{ pathname: '/quiz-config', params: { source: 'file' } }} style={styles.link}>
          upload a file
        </Link>
        .
      </Text>

      <SampleQuestion size={Math.min(width - 2 * TAB_PADDING, 440)} />

      <Text accessibilityRole="header" style={[styles.sectionTitle, styles.how]}>
        How it works
      </Text>
      {STEPS.map(({ title, text }, index) => (
        <View key={title} style={styles.step}>
          <View style={styles.number}>
            <Text maxFontSizeMultiplier={1.2} style={styles.numberText}>
              {index + 1}
            </Text>
          </View>
          <View style={styles.stepBody}>
            <Text style={styles.stepTitle}>{title}</Text>
            <Text style={styles.stepText}>{text}</Text>
          </View>
        </View>
      ))}

      <View
        style={[
          styles.streak,
          // Carries on behind the tab bar
          { marginBottom: -TAB_PADDING - barHeight, paddingBottom: 48 + barHeight },
        ]}>
        <Text accessibilityRole="header" style={styles.sectionTitle}>
          {streak > 0 ? `You're on a ${streak}-day streak` : 'Start a streak today'}
        </Text>
        <Text style={styles.streakText}>
          {streak > 0
            ? 'Take a quiz today to keep it going.'
            : 'Take a quiz today, then come back tomorrow.'}
        </Text>
        <CustomButton
          title="Create quiz"
          color="strong"
          onPress={() => router.push('/quiz-config')}
          style={styles.streakButton}
        />
      </View>
    </TabScreen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      marginTop: 12,
      fontFamily: fonts.heading,
      fontSize: 48,
      lineHeight: 48,
      letterSpacing: -1.4,
      color: colors.accent,
    },
    lead: {
      marginTop: 18,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 27,
      color: colors.text,
    },
    label: {
      marginTop: 28,
      marginBottom: 8,
      fontFamily: fonts.semiBold,
      fontSize: 17,
      color: colors.text,
    },
    input: {
      height: 56,
      marginBottom: 8,
      paddingHorizontal: 18,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 14,
      backgroundColor: colors.surface,
      fontFamily: fonts.body,
      fontSize: 18,
      color: colors.text,
    },
    note: {
      marginTop: 16,
      marginBottom: 48,
      fontFamily: fonts.body,
      fontSize: 17,
      color: colors.text,
    },
    link: {
      fontFamily: fonts.semiBold,
      textDecorationLine: 'underline',
      color: colors.accent,
    },
    sectionTitle: {
      fontFamily: fonts.heading,
      fontSize: 36,
      lineHeight: 38,
      letterSpacing: -0.7,
      color: colors.text,
    },
    how: { marginTop: 40, marginBottom: 32 },
    step: { flexDirection: 'row', gap: 18, marginBottom: 36 },
    number: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 56,
      height: 56,
      borderWidth: 6,
      borderColor: colors.strong,
      borderRadius: 28,
    },
    numberText: { fontFamily: fonts.heading, fontSize: 22, color: colors.text },
    stepBody: { flex: 1 },
    stepTitle: {
      fontFamily: fonts.headingSemiBold,
      fontSize: 24,
      lineHeight: 28,
      letterSpacing: -0.2,
      color: colors.text,
    },
    stepText: {
      marginTop: 8,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 27,
      color: colors.textSoft,
    },
    // Runs to the edges of the screen, like the web app's band
    streak: {
      marginTop: 28,
      marginHorizontal: -TAB_PADDING,
      paddingTop: 48,
      paddingHorizontal: TAB_PADDING,
      backgroundColor: colors.band,
    },
    streakText: {
      marginTop: 12,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 27,
      color: colors.textSoft,
    },
    streakButton: { alignSelf: 'flex-start', marginTop: 28 },
  })
);
