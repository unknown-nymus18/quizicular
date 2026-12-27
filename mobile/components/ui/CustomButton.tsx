import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

interface Props {
  title: string;
  onPress: () => void;
  /** Strong is black in light mode and white in dark mode. Quiet is only an outline. */
  color?: 'primary' | 'strong' | 'quiet';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

function CustomButton({ title, onPress, color = 'primary', disabled = false, style }: Props) {
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[color],
        pressed && styles[`${color}Pressed`],
        disabled && styles.disabled,
        style,
      ]}>
      <Text style={[styles.text, styles[`${color}Text`]]}>{title}</Text>
    </Pressable>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    button: {
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 56,
      paddingVertical: 12,
      paddingHorizontal: 26,
      borderWidth: 2,
      borderRadius: 14,
    },
    primary: { borderColor: colors.indigo, backgroundColor: colors.indigo },
    primaryPressed: { borderColor: colors.indigoDeep, backgroundColor: colors.indigoDeep },
    primaryText: { color: 'white' },
    strong: { borderColor: colors.strong, backgroundColor: colors.strong },
    strongPressed: { opacity: 0.8 },
    strongText: { color: colors.onStrong },
    quiet: { borderColor: colors.accent },
    quietPressed: { backgroundColor: colors.band },
    quietText: { color: colors.text },
    disabled: { opacity: 0.6 },
    text: { fontFamily: fonts.semiBold, fontSize: 18, textAlign: 'center' },
  })
);

export default CustomButton;
