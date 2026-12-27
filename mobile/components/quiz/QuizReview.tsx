import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import {
  choiceLetter,
  isAnswered,
  isCorrect,
  spokenQuestion,
  type QuizQuestion,
} from '@/scripts/questions';

import QuizChoice, { type QuizChoiceProps } from './QuizChoice';

interface Props {
  questions: QuizQuestion[];
  /** Shown under the title. */
  details?: string;
  title?: string;
  backLabel?: string;
  onBack: () => void;
}

/** Every choice, or what was typed and the answer when that was wrong. */
function reviewRows(question: QuizQuestion): QuizChoiceProps[] {
  if (question.type === 'fill_blank') {
    const answer: QuizChoiceProps = {
      bubble: '✓',
      text: question.answers[0],
      state: 'right',
      label: 'Correct answer',
    };
    if (question.chosen_text === undefined) return [answer];
    const typed = { text: question.chosen_text, label: 'Your answer' };
    return isCorrect(question)
      ? [{ ...typed, bubble: '✓', state: 'right' }]
      : [{ ...typed, bubble: '✗', state: 'wrong' }, answer];
  }
  return question.choices.map((text, index) => {
    const isAnswer = index === question.answer_index;
    const isChosen = index === question.chosen_answer;
    return {
      bubble: choiceLetter(question, index),
      text,
      state: isAnswer ? 'right' : isChosen ? 'wrong' : undefined,
      label: isChosen ? 'Your answer' : isAnswer ? 'Correct answer' : null,
    };
  });
}

/** Every question of a finished quiz, with the user's answer and the correct one. */
function QuizReview({
  questions,
  title = 'Review your answers',
  details,
  backLabel = 'Back to results',
  onBack,
}: Props) {
  const styles = useStyles();
  const [onlyWrong, setOnlyWrong] = useState(false);
  const correct = questions.filter(isCorrect).length;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {details ? <Text style={styles.details}>{details}</Text> : null}
      <Text style={styles.score}>
        {correct} of {questions.length} correct
      </Text>
      {correct < questions.length && (
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: onlyWrong }}
          onPress={() => setOnlyWrong(!onlyWrong)}
          style={({ pressed }) => [styles.filter, pressed && styles.filterPressed]}>
          <View style={[styles.filterBubble, onlyWrong && styles.filterOn]} />
          <Text style={styles.filterText}>
            Show only wrong answers ({questions.length - correct})
          </Text>
        </Pressable>
      )}
      <View style={styles.list}>
        {questions.map((question, questionIndex) => {
          const isRight = isCorrect(question);
          // Unanswered questions count as wrong, as they do in the score.
          if (onlyWrong && isRight) return null;
          const result = isRight
            ? '✓ Correct'
            : !isAnswered(question)
              ? '✗ Not answered'
              : '✗ Wrong';
          return (
            <View key={questionIndex}>
              <View style={styles.header}>
                <Text style={styles.number}>Question {questionIndex + 1}</Text>
                <Text style={[styles.number, isRight ? styles.right : styles.wrong]}>
                  {result}
                </Text>
              </View>
              <Text
                accessibilityRole="header"
                accessibilityLabel={spokenQuestion(question)}
                style={styles.question}>
                {question.question}
              </Text>
              <View style={styles.choices}>
                {reviewRows(question).map((row, index) => (
                  <QuizChoice key={index} {...row} />
                ))}
              </View>
              {question.explanation ? (
                <View style={styles.explanation}>
                  <Text style={styles.explanationTitle}>Explanation</Text>
                  <Text style={styles.explanationText}>{question.explanation}</Text>
                </View>
              ) : null}
            </View>
          );
        })}
      </View>
      <CustomButton title={backLabel} onPress={onBack} />
    </ScrollView>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    content: {
      width: '100%',
      maxWidth: 640,
      alignSelf: 'center',
      padding: 20,
      paddingBottom: 32,
    },
    title: {
      fontFamily: fonts.heading,
      fontSize: 38,
      lineHeight: 40,
      letterSpacing: -1,
      color: colors.text,
    },
    details: {
      marginTop: 12,
      fontFamily: fonts.body,
      fontSize: 17,
      lineHeight: 24,
      color: colors.textSoft,
    },
    score: { marginTop: 12, fontFamily: fonts.body, fontSize: 20, color: colors.textSoft },
    filter: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      gap: 12,
      minHeight: 48,
      marginTop: 20,
      paddingVertical: 9,
      paddingLeft: 12,
      paddingRight: 20,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 999,
      backgroundColor: colors.surface,
    },
    filterPressed: { backgroundColor: colors.band },
    filterBubble: {
      width: 24,
      height: 24,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 12,
    },
    filterOn: { borderColor: colors.amber, backgroundColor: colors.amber },
    filterText: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: 17, color: colors.text },
    list: { gap: 56, marginTop: 44, marginBottom: 48 },
    header: { flexDirection: 'row', justifyContent: 'space-between', gap: 16 },
    number: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.textSoft },
    right: { color: colors.right },
    wrong: { color: colors.wrong },
    question: {
      marginTop: 8,
      marginBottom: 18,
      fontFamily: fonts.headingSemiBold,
      fontSize: 23,
      lineHeight: 28,
      letterSpacing: -0.2,
      color: colors.text,
    },
    choices: { gap: 10 },
    explanation: {
      marginTop: 12,
      paddingVertical: 16,
      paddingHorizontal: 18,
      borderRadius: 16,
      backgroundColor: colors.band,
    },
    explanationTitle: { marginBottom: 4, fontFamily: fonts.bold, fontSize: 16, color: colors.text },
    explanationText: { fontFamily: fonts.body, fontSize: 17, lineHeight: 25, color: colors.text },
  })
);

export default QuizReview;
