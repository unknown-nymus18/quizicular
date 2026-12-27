import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';
import {
  choiceLetter,
  isCorrect,
  spokenQuestion,
  type Answer,
  type ChoiceQuestion,
  type QuizQuestion,
} from '@/scripts/questions';

import BlankAnswer from './BlankAnswer';
import QuizChoice from './QuizChoice';

interface Props {
  question: QuizQuestion;
  notice?: string | null;
  onAnswer: (answer: Answer) => void;
}

function QuizCard({ question, notice, onAnswer }: Props) {
  const styles = useStyles();

  return (
    <View>
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      <Text
        accessibilityRole="header"
        accessibilityLabel={spokenQuestion(question)}
        style={styles.question}>
        {question.question}
      </Text>
      {question.type === 'fill_blank' ? (
        <BlankAnswer
          chosen={question.chosen_text}
          isRight={isCorrect(question)}
          onAnswer={(text) => onAnswer({ chosen_text: text })}
        />
      ) : (
        <Choices question={question} onAnswer={onAnswer} />
      )}
    </View>
  );
}

interface ChoicesProps {
  question: ChoiceQuestion;
  onAnswer: (answer: Answer) => void;
}

function Choices({ question, onAnswer }: ChoicesProps) {
  const styles = useStyles();
  const { answer_index: answer, chosen_answer: chosen } = question;
  const isAnswered = chosen !== undefined;
  return (
    <View style={styles.choices}>
      {question.choices.map((choice, index) => {
        const isChosen = index === chosen;
        const result = isChosen ? (index === answer ? 'right' : 'wrong') : 'other';
        return (
          <Pressable
            key={index}
            accessibilityRole="button"
            disabled={isAnswered}
            onPress={() => onAnswer({ chosen_answer: index })}>
            {({ pressed }) => (
              <QuizChoice
                bubble={choiceLetter(question, index)}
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
