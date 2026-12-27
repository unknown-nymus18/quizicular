import { StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

export interface QuizChoiceProps {
  /** A letter or a mark. */
  bubble: string;
  text: string;
  /** Other: one that was not picked, once the question is answered. */
  state?: 'right' | 'wrong' | 'other';
  label?: string | null;
  pressed?: boolean;
}

/** One answer with its bubble, in the quiz and in the review. */
function QuizChoice({ bubble, text, state, label, pressed = false }: QuizChoiceProps) {
  const styles = useStyles();
  return (
    <View style={[styles.choice, pressed && styles.pressed, state && styles[state]]}>
      <View
        style={[
          styles.bubble,
          pressed && styles.pressedBubble,
          state && styles[`${state}Bubble`],
        ]}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.letter, state && styles[`${state}Letter`]]}>
          {bubble}
        </Text>
      </View>
      <Text style={[styles.text, state === 'other' && styles.otherText]}>{text}</Text>
      {label ? <Text style={[styles.label, state && styles[`${state}Text`]]}>{label}</Text> : null}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 60,
      paddingVertical: 10,
      paddingLeft: 12,
      paddingRight: 14,
      borderWidth: 2,
      borderColor: colors.line,
      borderRadius: 16,
      backgroundColor: colors.surface,
    },
    bubble: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 36,
      height: 36,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 18,
    },
    letter: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.accent },
    text: { flex: 1, fontFamily: fonts.body, fontSize: 18, lineHeight: 24, color: colors.text },
    label: {
      maxWidth: 76,
      fontFamily: fonts.semiBold,
      fontSize: 15,
      textAlign: 'right',
      color: colors.text,
    },

    pressed: { borderColor: colors.accent },
    pressedBubble: { backgroundColor: colors.band },

    right: { borderColor: colors.right, backgroundColor: colors.rightBg },
    rightBubble: { borderColor: colors.right, backgroundColor: colors.right },
    rightLetter: { color: colors.rightBg },
    rightText: { color: colors.right },

    wrong: { borderColor: colors.wrong, backgroundColor: colors.wrongBg },
    wrongBubble: { borderColor: colors.wrong, backgroundColor: colors.wrong },
    wrongLetter: { color: colors.wrongBg },
    wrongText: { color: colors.wrong },

    other: {},
    otherBubble: { borderColor: colors.lineStrong },
    otherLetter: { color: colors.muted },
    otherText: { color: colors.muted },
  })
);

export default QuizChoice;
