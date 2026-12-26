import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import QuizCard from '@/components/quiz/QuizCard';
import QuizCompleted from '@/components/quiz/QuizCompleted';
import QuizTimer from '@/components/quiz/QuizTimer';
import CustomButton from '@/components/ui/CustomButton';
import LottieAnimation from '@/components/ui/LottieAnimation';
import { colors, gradients } from '@/constants/theme';
import QuizApi, { type GeneratedQuiz } from '@/scripts/QuizApi';

/** How long the right/wrong colour shows before the next question. */
const NEXT_QUESTION_DELAY_MS = 2000;

export default function QuizScreen() {
  const params = useLocalSearchParams<{
    topic: string;
    difficulty: string;
    questions: string;
    timer?: string;
    fileUri?: string;
    fileName?: string;
  }>();
  const { topic, difficulty, fileUri, fileName } = params;
  const questionsNumber = Number(params.questions) || 5;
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
    QuizApi.getQuiz(topic, difficulty, questionsNumber, file)
      .then((response) => {
        if (cancelled) return;
        if (response.ai_generated_quiz.length > 0) setQuiz(response);
        else setError('The quiz could not be created.');
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [topic, difficulty, questionsNumber, fileUri, fileName, loadCount]);

  useEffect(() => () => clearTimeout(nextQuestion.current), []);

  function tryAgain() {
    setError('');
    setLoadCount((count) => count + 1);
  }

  function finish(how: 'completed' | 'timedOut') {
    clearTimeout(nextQuestion.current);
    setResult(how);
  }

  function onChoiceSelect(choice: number) {
    if (!quiz) return;
    const questions = quiz.ai_generated_quiz.map((question, index) =>
      index === currentIndex ? { ...question, chosen_answer: choice } : question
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
        <View style={styles.center}>
          <Text style={styles.message}>{error}</Text>
          <CustomButton title="Try again" color="black" onPress={tryAgain} />
        </View>
      );
    }
    if (!quiz) {
      return (
        <View style={styles.center}>
          <LottieAnimation
            animationData={require('@/assets/animations/ai-loading-screen.json')}
            width={300}
            height={300}
          />
          <Text style={styles.message}>Generating your quiz...</Text>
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
    return (
      <>
        {timerSeconds > 0 && (
          <QuizTimer seconds={timerSeconds} onTimeUp={() => finish('timedOut')} />
        )}
        <ScrollView contentContainerStyle={styles.question}>
          <QuizCard
            key={currentIndex}
            question={quiz.ai_generated_quiz[currentIndex]}
            questionNumber={currentIndex + 1}
            notice={currentIndex === 0 ? quiz.notice : null}
            total={quiz.ai_generated_quiz.length}
            onChoiceSelect={onChoiceSelect}
          />
        </ScrollView>
      </>
    );
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      {renderContent()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f5f7fa', backgroundImage: gradients.quiz },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 20 },
  message: { fontSize: 16, textAlign: 'center', color: colors.text },
  question: {
    flexGrow: 1,
    justifyContent: 'center',
    width: '100%',
    maxWidth: 540,
    alignSelf: 'center',
    padding: 20,
  },
});
