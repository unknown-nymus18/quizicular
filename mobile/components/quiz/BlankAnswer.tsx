import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';

import QuizChoice from './QuizChoice';

interface Props {
  /** Missing until the question is answered. */
  chosen?: string;
  isRight: boolean;
  onAnswer: (text: string) => void;
}

/** The box to type a missing word in. */
function BlankAnswer({ chosen, isRight, onAnswer }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [text, setText] = useState('');

  function check() {
    if (text.trim()) onAnswer(text.trim());
  }

  if (chosen !== undefined) {
    return (
      <View accessibilityLiveRegion="polite">
        <QuizChoice
          bubble={isRight ? '✓' : '✗'}
          text={chosen}
          state={isRight ? 'right' : 'wrong'}
          label={isRight ? 'Correct' : 'Wrong'}
        />
      </View>
    );
  }
  return (
    <View style={styles.answer}>
      <TextInput
        accessibilityLabel="Missing word"
        value={text}
        onChangeText={setText}
        onSubmitEditing={check}
        placeholder="Type the missing word"
        placeholderTextColor={colors.muted}
        // Suggestions would give the spelling away, or change a right answer.
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        spellCheck={false}
        autoFocus
        maxLength={100}
        returnKeyType="done"
        style={styles.input}
      />
      <CustomButton title="Check answer" disabled={!text.trim()} onPress={check} />
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    answer: { gap: 12 },
    input: {
      height: 60,
      paddingHorizontal: 18,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 16,
      backgroundColor: colors.surface,
      fontFamily: fonts.body,
      fontSize: 20,
      color: colors.text,
    },
  })
);

export default BlankAnswer;
