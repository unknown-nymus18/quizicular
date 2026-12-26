import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/constants/theme';

interface Props {
  title: string;
  onPress: () => void;
  color?: 'primary' | 'secondary' | 'black' | 'outline';
  size?: 'small' | 'large';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

function CustomButton({
  title,
  onPress,
  color = 'primary',
  size = 'large',
  disabled = false,
  style,
}: Props) {
  const isLight = color === 'secondary' || color === 'outline';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[size],
        styles[color],
        (pressed || disabled) && styles.dimmed,
        style,
      ]}>
      <Text style={[styles.text, size === 'small' && styles.smallText, isLight && styles.darkText]}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  small: { minHeight: 36, paddingHorizontal: 12 },
  large: { minHeight: 48, paddingHorizontal: 24 },
  primary: { backgroundColor: colors.primarySoft },
  secondary: { backgroundColor: 'white' },
  black: { backgroundColor: 'black' },
  outline: { backgroundColor: 'white', borderWidth: 2, borderColor: 'black' },
  dimmed: { opacity: 0.6 },
  text: { color: 'white', fontSize: 16, fontWeight: '600' },
  smallText: { fontSize: 14 },
  darkText: { color: 'black' },
});

export default CustomButton;
