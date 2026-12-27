import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import { fonts } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import { createThemedStyles } from '@/context/ThemeContext';
import { isCorrect } from '@/scripts/questions';
import QuizApi, { type QuizAttemptRequest } from '@/scripts/QuizApi';

import QuizReview from './QuizReview';

interface Props {
  attempt: QuizAttemptRequest;
  /** The timer ran out and submitted the quiz. */
  timedOut: boolean;
}

/** Stores the finished quiz, then shows the result. */
function QuizCompleted({ attempt, timedOut }: Props) {
  const styles = useStyles();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [message, setMessage] = useState('Saving your score...');
  const [reviewing, setReviewing] = useState(false);
  // Only store the quiz once, even if React runs the effect again.
  const submitted = useRef(false);

  const questions = attempt.ai_generated_quiz;
  const correct = questions.filter(isCorrect).length;

  useEffect(() => {
    if (submitted.current) return;
    submitted.current = true;

    QuizApi.addQuizAttempt(attempt)
      .then(({ quiz_attempt }) => {
        setMessage(
          typeof quiz_attempt.score === 'number'
            ? `You earned ${quiz_attempt.score} / 10 points`
            : 'Your quiz was saved.'
        );
        // Score and quiz count changed: update the stored user.
        refreshUser();
      })
      .catch(() => setMessage('Your score could not be saved.'));
  }, [attempt, refreshUser]);

  if (reviewing) {
    return <QuizReview questions={questions} onBack={() => setReviewing(false)} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.animation}>
        <LottieAnimation
          animationData={require('@/assets/animations/Success.json')}
          width={180}
          height={180}
          loop={false}
          playOnClick
        />
      </View>
      <Text accessibilityRole="header" style={styles.title}>
        {timedOut ? "Time's up" : 'Quiz completed'}
      </Text>
      <Text style={styles.score}>
        You got {correct} of {questions.length} right
      </Text>
      <Text style={styles.message} accessibilityLiveRegion="polite">
        {message}
      </Text>
      <View style={styles.actions}>
        <CustomButton title="Review answers" onPress={() => setReviewing(true)} />
        <CustomButton
          title="Create another quiz"
          color="quiet"
          onPress={() => router.dismissTo('/quiz-config')}
        />
        <CustomButton title="Go home" color="quiet" onPress={() => router.dismissTo('/')} />
      </View>
    </ScrollView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
      padding: 20,
    },
    // The drawing has empty space around the tick
    animation: { alignSelf: 'flex-start', marginLeft: -34 },
    title: {
      fontFamily: fonts.heading,
      fontSize: 42,
      lineHeight: 44,
      letterSpacing: -1.2,
      color: colors.text,
    },
    score: { marginTop: 20, fontFamily: fonts.semiBold, fontSize: 24, color: colors.text },
    message: {
      marginTop: 10,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 26,
      color: colors.textSoft,
    },
    actions: { gap: 12, marginTop: 32 },
  })
);

export default QuizCompleted;
