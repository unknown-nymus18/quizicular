import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  /** A switch, bubbles next to their labels, or bubbles with the labels inside. */
  look: 'switch' | 'dots' | 'bubbles';
}

/** Pick one of a few options. Chosen bubbles fill with the amber of the logo's dot. */
function OptionPicker<T extends string>({ label, options, value, onChange, look }: Props<T>) {
  const styles = useStyles();

  function renderOption(text: string, isSelected: boolean, pressed: boolean) {
    if (look === 'switch') {
      return (
        <View style={[styles.segment, isSelected && styles.segmentSelected]}>
          <Text style={[styles.segmentText, isSelected && styles.segmentTextSelected]}>{text}</Text>
        </View>
      );
    }
    const bubble = [
      look === 'dots' ? styles.dot : styles.bubble,
      pressed && styles.pressed,
      isSelected && styles.filled,
    ];
    if (look === 'dots') {
      return (
        <View style={styles.dotRow}>
          <View style={bubble} />
          <Text style={styles.dotText}>{text}</Text>
        </View>
      );
    }
    return (
      <View style={bubble}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[styles.bubbleText, isSelected && styles.filledText]}>
          {text}
        </Text>
      </View>
    );
  }

  return (
    <View
      style={look === 'switch' ? styles.track : styles.options}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}>
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isSelected }}
            onPress={() => onChange(option.value)}>
            {({ pressed }) => renderOption(option.label, isSelected, pressed)}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    track: {
      flexDirection: 'row',
      alignSelf: 'flex-start',
      padding: 4,
      borderRadius: 999,
      backgroundColor: colors.band,
    },
    segment: {
      justifyContent: 'center',
      minHeight: 44,
      paddingHorizontal: 20,
      borderRadius: 999,
    },
    segmentSelected: { backgroundColor: colors.strong },
    segmentText: { fontFamily: fonts.semiBold, fontSize: 16, color: colors.text },
    segmentTextSelected: { color: colors.onStrong },

    options: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12 },
    dotRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 48,
      paddingRight: 8,
    },
    dot: {
      width: 28,
      height: 28,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 14,
    },
    dotText: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
    bubble: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 56,
      height: 56,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 28,
    },
    bubbleText: { fontFamily: fonts.semiBold, fontSize: 18, color: colors.text },
    pressed: { backgroundColor: colors.band },
    filled: { borderColor: colors.amber, backgroundColor: colors.amber },
    filledText: { color: 'black' },
  })
);

export default OptionPicker;
