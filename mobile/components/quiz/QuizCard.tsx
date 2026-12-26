import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cardShadow, colors, gradients } from '@/constants/theme';
import type { QuizQuestion } from '@/scripts/QuizApi';

interface Props {
  question: QuizQuestion;
  questionNumber: number;
  total: number;
  notice?: string | null;
  onChoiceSelect: (selectedIndex: number) => void;
}

/** One question. Give it a new `key` for each question so it starts unanswered. */
function QuizCard({ question, questionNumber, total, notice, onChoiceSelect }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  function selectChoice(index: number) {
    if (selected !== null) return; // Only the first tap counts
    setSelected(index);
    onChoiceSelect(index);
  }

  return (
    <View style={styles.card}>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <View style={styles.badge}>
        <Text style={styles.badgeText}>
          Question {questionNumber} out of {total}
        </Text>
      </View>
      <Text style={styles.question}>{question.question}</Text>
      {question.choices.map((choice, index) => {
        const isSelected = selected === index;
        const isCorrect = index === question.answer_index;
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            disabled={selected !== null}
            onPress={() => selectChoice(index)}
            style={({ pressed }) => [
              styles.option,
              pressed && styles.pressed,
              isSelected && (isCorrect ? styles.correct : styles.incorrect),
            ]}>
            <Text style={[styles.optionText, isSelected && styles.selectedText]}>{choice}</Text>
            {isSelected && <Text style={styles.mark}>{isCorrect ? '✓' : '✗'}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    borderRadius: 20,
    backgroundColor: 'white',
    boxShadow: cardShadow,
  },
  notice: {
    marginBottom: 20,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#fffbeb',
    fontSize: 14,
    lineHeight: 20,
    color: '#92400e',
  },
  badge: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: colors.primary,
    backgroundImage: gradients.badge,
  },
  badgeText: { fontSize: 14, fontWeight: '600', color: 'white' },
  question: {
    marginVertical: 24,
    fontSize: 22,
    lineHeight: 30,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.text,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: 'white',
  },
  pressed: { borderColor: colors.primary, backgroundColor: '#f7f8ff' },
  correct: {
    borderColor: '#2f855a',
    backgroundColor: '#38a169',
    backgroundImage: gradients.correct,
  },
  incorrect: {
    borderColor: '#c53030',
    backgroundColor: '#e53e3e',
    backgroundImage: gradients.incorrect,
  },
  optionText: { flex: 1, fontSize: 16, fontWeight: '500', color: colors.text },
  selectedText: { color: 'white', fontWeight: '600' },
  mark: { fontSize: 20, fontWeight: 'bold', color: 'white' },
});

export default QuizCard;
