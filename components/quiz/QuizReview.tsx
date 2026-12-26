import { ScrollView, StyleSheet, Text, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import { cardShadow, colors } from '@/constants/theme';
import type { QuizQuestion } from '@/scripts/QuizApi';

interface Props {
  questions: QuizQuestion[];
  onBack: () => void;
}

/** Every question of a finished quiz, with the user's answer and the correct one. */
function QuizReview({ questions, onBack }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Review your answers</Text>
      {questions.map((question, questionIndex) => {
        const isCorrect = question.chosen_answer === question.answer_index;
        const result = isCorrect
          ? '✓ Correct'
          : question.chosen_answer === undefined
            ? '✗ Not answered'
            : '✗ Wrong';
        return (
          <View key={questionIndex} style={styles.item}>
            <View style={styles.header}>
              <Text style={styles.number}>Question {questionIndex + 1}</Text>
              <Text style={[styles.result, !isCorrect && styles.wrongText]}>{result}</Text>
            </View>
            <Text style={styles.question}>{question.question}</Text>
            {question.choices.map((choice, index) => {
              const isAnswer = index === question.answer_index;
              const isChosen = index === question.chosen_answer;
              const label = isChosen ? 'Your answer' : isAnswer ? 'Correct answer' : null;
              return (
                <View
                  key={index}
                  style={[
                    styles.choice,
                    isAnswer ? styles.rightChoice : isChosen && styles.wrongChoice,
                  ]}>
                  <Text style={styles.choiceText}>{choice}</Text>
                  {label && <Text style={styles.label}>{label}</Text>}
                </View>
              );
            })}
          </View>
        );
      })}
      <CustomButton title="Back to results" color="black" onPress={onBack} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20 },
  title: {
    marginBottom: 20,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    color: colors.heading,
  },
  item: {
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'white',
    boxShadow: cardShadow,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  number: { fontSize: 14, fontWeight: '600', color: '#475569' },
  result: { fontSize: 14, fontWeight: '600', color: colors.right },
  wrongText: { color: colors.wrong },
  question: {
    marginTop: 12,
    marginBottom: 8,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: '600',
    color: colors.text,
  },
  choice: {
    marginTop: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 12,
  },
  rightChoice: { borderColor: colors.rightBorder, backgroundColor: colors.rightBackground },
  wrongChoice: { borderColor: colors.wrongBorder, backgroundColor: colors.wrongBackground },
  choiceText: { fontSize: 16, color: colors.text },
  label: { marginTop: 4, fontSize: 13, fontWeight: '700', color: colors.text },
});

export default QuizReview;
