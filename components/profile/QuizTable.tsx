import { StyleSheet, Text, View } from 'react-native';

import type { QuizAttempt } from '@/scripts/QuizApi';

interface Props {
  quizzes: QuizAttempt[];
  /** Shown instead of the quizzes when there are none. */
  emptyMessage: string;
}

function QuizTable({ quizzes, emptyMessage }: Props) {
  return (
    <View>
      <Text style={styles.title}>Your quizzes</Text>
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

const styles = StyleSheet.create({
  title: { paddingVertical: 14, fontSize: 16, fontWeight: '900', color: '#141a28' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  quiz: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(20, 26, 40, 0.08)',
  },
  heading: {
    paddingBottom: 8,
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    color: 'rgba(20, 26, 40, 0.55)',
  },
  topicColumn: { flex: 1 },
  topic: { fontSize: 15, fontWeight: '600', color: '#141a28' },
  details: {
    marginTop: 2,
    fontSize: 13,
    textTransform: 'capitalize',
    color: 'rgba(20, 26, 40, 0.6)',
  },
  score: { fontSize: 15, fontWeight: '700', color: '#141a28' },
  empty: {
    paddingVertical: 18,
    textAlign: 'center',
    fontWeight: '800',
    color: 'rgba(20, 26, 40, 0.5)',
  },
});

export default QuizTable;
