import { useLocalSearchParams, useRouter } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import QuizCard from '@/components/quiz/QuizCard';
import QuizCompleted from '@/components/quiz/QuizCompleted';
import QuizProgress from '@/components/quiz/QuizProgress';
import QuizTimer from '@/components/quiz/QuizTimer';
import CustomButton from '@/components/ui/CustomButton';
import LoadingIcon from '@/components/ui/LoadingIcon';
import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import { isAnswered, type Answer, type QuizQuestion } from '@/scripts/questions';
import QuizApi, { type GeneratedQuiz } from '@/scripts/QuizApi';

/** How long the right/wrong colour shows before the next question. */
const NEXT_QUESTION_DELAY_MS = 2000;

export default function QuizScreen() {
  const styles = useStyles();
  const router = useRouter();
  const headerHeight = useHeaderHeight();
  const params = useLocalSearchParams<{
    topic: string;
    difficulty: string;
    questions: string;
    types?: string;
    timer?: string;
    fileUri?: string;
    fileName?: string;
  }>();
  const { topic, difficulty, fileUri, fileName } = params;
  const questionsNumber = Number(params.questions) || 5;
  const questionTypes = params.types || 'multiple_choice';
  // Time limit for the whole quiz. 0 means no timer.
  const timerSeconds = Number(params.timer) || 0;

  const [quiz, setQuiz] = useState<GeneratedQuiz | null>(null);
  const [error, setError] = useState('');
  const [loadCount, setLoadCount] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<'completed' | 'timedOut' | null>(null);
  const nextQuestion = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let cancelled = false;
    const file = fileUri && fileName ? { uri: fileUri, name: fileName } : undefined;
    QuizApi.getQuiz(topic, difficulty, questionsNumber, questionTypes, file)
      .then((response) => {
        if (cancelled) return;
        if (response.ai_generated_quiz.length > 0) setQuiz(response);
        else setError('No questions came back. Wait a minute, then try again.');
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [topic, difficulty, questionsNumber, questionTypes, fileUri, fileName, loadCount]);

  useEffect(() => () => clearTimeout(nextQuestion.current), []);

  function tryAgain() {
    setError('');
    setLoadCount((count) => count + 1);
  }

  function finish(how: 'completed' | 'timedOut') {
    clearTimeout(nextQuestion.current);
    setResult(how);
  }

  function onAnswer(answer: Answer) {
    // Only the first answer counts.
    if (!quiz || isAnswered(quiz.ai_generated_quiz[currentIndex])) return;
    const questions = quiz.ai_generated_quiz.map((question, index) =>
      index === currentIndex ? ({ ...question, ...answer } as QuizQuestion) : question
    );
    setQuiz({ ...quiz, ai_generated_quiz: questions });

    const isLastQuestion = currentIndex === questions.length - 1;
    nextQuestion.current = setTimeout(() => {
      if (isLastQuestion) finish('completed');
      else setCurrentIndex(currentIndex + 1);
    }, NEXT_QUESTION_DELAY_MS);
  }

  function renderContent() {
    if (error) {
      return (
        <View style={styles.failed}>
          <Text accessibilityRole="header" style={styles.title}>
            Your quiz wasn&apos;t created
          </Text>
          <Text style={styles.message}>{error}</Text>
          <View style={styles.actions}>
            <CustomButton title="Try again" onPress={tryAgain} />
            <CustomButton
              title="Create another quiz"
              color="quiet"
              onPress={() => router.dismissTo('/quiz-config')}
            />
          </View>
        </View>
      );
    }
    if (!quiz) {
      return (
        <View style={styles.loading}>
          <LoadingIcon size={200} label="Creating your quiz" />
          <Text style={styles.loadingText}>Creating your quiz</Text>
        </View>
      );
    }
    if (result) {
      return (
        <QuizCompleted
          attempt={{
            topic: quiz.topic,
            difficulty: quiz.difficulty,
            ai_generated_quiz: quiz.ai_generated_quiz,
          }}
          timedOut={result === 'timedOut'}
        />
      );
    }
    const question = quiz.ai_generated_quiz[currentIndex];
    return (
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={headerHeight}
        style={styles.play}>
        <View style={styles.top}>
          <QuizProgress
            answered={currentIndex + (isAnswered(question) ? 1 : 0)}
            questionNumber={currentIndex + 1}
            total={quiz.ai_generated_quiz.length}
          />
          {timerSeconds > 0 && (
            <QuizTimer seconds={timerSeconds} onTimeUp={() => finish('timedOut')} />
          )}
        </View>
        {/* The key makes each question start at the top */}
        <ScrollView
          key={currentIndex}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.question}>
          <QuizCard
            question={question}
            notice={currentIndex === 0 ? quiz.notice : null}
            onAnswer={onAnswer}
          />
        </ScrollView>
      </KeyboardAvoidingView>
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
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
    loadingText: { fontFamily: fonts.headingSemiBold, fontSize: 24, color: colors.text },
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
      fontSize: 42,
      lineHeight: 44,
      letterSpacing: -1.2,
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
    play: { flex: 1 },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      paddingHorizontal: 20,
    },
    question: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      padding: 20,
      paddingBottom: 32,
    },
  })
);
