import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';
import type { QuizAttempt } from '@/scripts/QuizApi';

interface Props {
  quizzes: QuizAttempt[];
  /** Shown instead of the quizzes when there are none. */
  emptyMessage: string;
}

function QuizTable({ quizzes, emptyMessage }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View>
      <Text accessibilityRole="header" style={styles.title}>Your quizzes</Text>
      {quizzes.length === 0 ? (
        <Text style={styles.empty}>{emptyMessage}</Text>
      ) : (
        <>
          <View style={styles.row}>
            <Text style={[styles.heading, styles.topicColumn]}>Topic</Text>
            <Text style={[styles.heading, styles.scoreHeading]}>Score</Text>
          </View>
          {quizzes.map((quiz) => (
            <Pressable
              key={quiz.id}
              accessibilityRole="button"
              accessibilityHint="Shows the questions and your answers"
              onPress={() => router.push({ pathname: '/quizzes/[id]', params: { id: quiz.id } })}
              style={({ pressed }) => [styles.row, styles.quiz, pressed && styles.pressed]}>
              <View style={styles.topicColumn}>
                <Text style={styles.topic} numberOfLines={2}>
                  {quiz.topic}
                </Text>
                <Text style={styles.details}>
                  {quiz.difficulty} · {new Date(quiz.completed_at).toLocaleDateString()}
                </Text>
              </View>
              <Text style={styles.score}>
                {typeof quiz.score === 'number' ? `${quiz.score} / 10` : '-'}
              </Text>
              <Svg viewBox="0 0 24 24" width={20} height={20}>
                <Path
                  d="M9 5l7 7-7 7"
                  fill="none"
                  stroke={colors.muted}
                  strokeWidth={2.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </Svg>
            </Pressable>
          ))}
        </>
      )}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: { paddingVertical: 14, fontFamily: fonts.headingSemiBold, fontSize: 24, color: colors.heading },
    row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    quiz: {
      paddingVertical: 12,
      borderTopWidth: 1,
      borderTopColor: colors.plum(0.08),
    },
    heading: {
      paddingBottom: 8,
      fontSize: 12,
      fontFamily: fonts.bold,
      textTransform: 'uppercase',
      color: colors.plum(0.7),
    },
    // Above the scores, which have an arrow after them
    scoreHeading: { marginRight: 32 },
    pressed: { backgroundColor: colors.band },
    topicColumn: { flex: 1 },
    topic: { fontSize: 15, fontFamily: fonts.semiBold, color: colors.heading },
    details: {
      marginTop: 2,
      fontFamily: fonts.body,
      fontSize: 14,
      textTransform: 'capitalize',
      color: colors.plum(0.7),
    },
    score: { fontSize: 15, fontFamily: fonts.bold, color: colors.heading },
    empty: {
      paddingVertical: 18,
      textAlign: 'center',
      fontFamily: fonts.bold,
      color: colors.plum(0.7),
    },
  })
);

export default QuizTable;
