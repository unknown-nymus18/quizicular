import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import { colors } from '@/constants/theme';
import { useAuth } from '@/context/AuthContext';
import QuizApi, { type QuizAttemptRequest } from '@/scripts/QuizApi';

import QuizReview from './QuizReview';

interface Props {
  attempt: QuizAttemptRequest;
  /** The timer ran out and submitted the quiz. */
  timedOut: boolean;
}

/** Stores the finished quiz, then shows the result. */
function QuizCompleted({ attempt, timedOut }: Props) {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [message, setMessage] = useState('Saving your score...');
  const [reviewing, setReviewing] = useState(false);
  // Only store the quiz once, even if React runs the effect again.
  const submitted = useRef(false);

  const questions = attempt.ai_generated_quiz;
  const correct = questions.filter((q) => q.chosen_answer === q.answer_index).length;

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
      <LottieAnimation
        animationData={require('@/assets/animations/Success.json')}
        width={240}
        height={240}
        loop={false}
        playOnClick
      />
      <Text style={styles.title}>{timedOut ? "Time's up!" : 'Quiz completed'}</Text>
      <Text style={styles.score}>
        Correct answers: {correct} / {questions.length}
      </Text>
      <Text style={styles.caption} accessibilityLiveRegion="polite">
        {message}
      </Text>
      <Text style={styles.caption}>Review your answers and try again to improve your score.</Text>
      <View style={styles.actions}>
        <CustomButton title="Review answers" color="black" onPress={() => setReviewing(true)} />
        <CustomButton title="Go Home" color="black" onPress={() => router.dismissTo('/')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 30, fontWeight: '700', color: colors.heading },
  score: { marginVertical: 12, fontSize: 22, fontWeight: '600', color: colors.heading },
  caption: { marginVertical: 8, fontSize: 15, textAlign: 'center', color: '#475569' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 16,
  },
});

export default QuizCompleted;
