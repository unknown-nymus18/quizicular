import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import type { QuizQuestion } from '@/scripts/QuizApi';

import QuizChoice from './QuizChoice';

interface Props {
  question: QuizQuestion;
  notice?: string | null;
  onChoiceSelect: (selectedIndex: number) => void;
}

function QuizCard({ question, notice, onChoiceSelect }: Props) {
  const styles = useStyles();
  const { answer_index: answer, chosen_answer: chosen } = question;
  const isAnswered = chosen !== undefined;

  return (
    <View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <Text accessibilityRole="header" style={styles.question}>
        {question.question}
      </Text>
      <View style={styles.choices}>
        {question.choices.map((choice, index) => {
          const isChosen = index === chosen;
          const result = isChosen ? (index === answer ? 'right' : 'wrong') : 'other';
          return (
            <Pressable
              key={index}
              accessibilityRole="button"
              disabled={isAnswered}
              onPress={() => onChoiceSelect(index)}>
              {({ pressed }) => (
                <QuizChoice
                  index={index}
                  text={choice}
                  pressed={pressed}
                  state={isAnswered ? result : undefined}
                  label={isChosen ? (result === 'right' ? 'Correct' : 'Wrong') : null}
                />
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    notice: {
      marginBottom: 24,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      overflow: 'hidden',
      backgroundColor: colors.noticeBg,
      fontFamily: fonts.body,
      fontSize: 16,
      lineHeight: 23,
      color: colors.notice,
    },
    question: {
      marginBottom: 28,
      fontFamily: fonts.headingSemiBold,
      fontSize: 28,
      lineHeight: 33,
      letterSpacing: -0.5,
      color: colors.text,
    },
    choices: { gap: 10 },
  })
);

export default QuizCard;
