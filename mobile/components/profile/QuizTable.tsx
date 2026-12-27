import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import type { QuizAttempt } from '@/scripts/QuizApi';

interface Props {
  quizzes: QuizAttempt[];
  /** Shown instead of the quizzes when there are none. */
  emptyMessage: string;
}

function QuizTable({ quizzes, emptyMessage }: Props) {
  const styles = useStyles();
  return (
    <View>
      <Text accessibilityRole="header" style={styles.title}>Your quizzes</Text>
      {quizzes.length === 0 ? (
        <Text style={styles.empty}>{emptyMessage}</Text>
      ) : (
        <>
          <View style={styles.row}>
            <Text style={[styles.heading, styles.topicColumn]}>Topic</Text>
            <Text style={styles.heading}>Score</Text>
          </View>
          {quizzes.map((quiz) => (
            <View key={quiz.id} style={[styles.row, styles.quiz]}>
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
            </View>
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
