import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import QuizReview from '@/components/quiz/QuizReview';
import CustomButton from '@/components/ui/CustomButton';
import LoadingIcon from '@/components/ui/LoadingIcon';
import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import QuizApi, { type QuizAttemptDetail } from '@/scripts/QuizApi';

/** A quiz the user took before, opened from their profile. */
export default function PastQuizScreen() {
  const styles = useStyles();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [quiz, setQuiz] = useState<QuizAttemptDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [loadCount, setLoadCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    QuizApi.getUserQuiz(Number(id))
      .then((response) => {
        if (!cancelled) setQuiz(response);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id, loadCount]);

  function tryAgain() {
    setFailed(false);
    setLoadCount((count) => count + 1);
  }

  function renderContent() {
    if (failed) {
      return (
        <View style={styles.failed}>
          <Text accessibilityRole="header" style={styles.title}>
            This quiz didn&apos;t open
          </Text>
          <Text style={styles.message}>Check your internet connection, then try again.</Text>
          <View style={styles.actions}>
            <CustomButton title="Try again" onPress={tryAgain} />
            <CustomButton
              title="Back to profile"
              color="quiet"
              onPress={() => router.dismissTo('/profile')}
            />
          </View>
        </View>
      );
    }
    if (!quiz) {
      return (
        <View style={styles.loading}>
          <LoadingIcon size={140} label="Opening your quiz" />
        </View>
      );
    }
    const date = new Date(quiz.completed_at).toLocaleDateString(undefined, { dateStyle: 'long' });
    return (
      <QuizReview
        title={quiz.topic}
        details={`Taken on ${date}, ${quiz.difficulty} difficulty`}
        questions={quiz.quiz_data}
        backLabel="Back to profile"
        onBack={() => router.dismissTo('/profile')}
      />
    );
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      {renderContent()}
    </SafeAreaView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.pageSolid, backgroundImage: colors.page },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    failed: {
      flex: 1,
      justifyContent: 'center',
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
      padding: 20,
    },
    title: {
      fontFamily: fonts.heading,
      fontSize: 38,
      lineHeight: 40,
      letterSpacing: -1,
      color: colors.text,
    },
    message: {
      marginTop: 12,
      fontFamily: fonts.body,
      fontSize: 18,
      lineHeight: 26,
      color: colors.textSoft,
    },
    actions: { gap: 12, marginTop: 32 },
  })
);
