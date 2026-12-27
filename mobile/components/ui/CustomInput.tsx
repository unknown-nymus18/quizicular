import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';

interface Props extends TextInputProps {
  label: string;
}

function CustomInput({ label, ...inputProps }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        {...inputProps}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.focused]}
      />
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    field: { marginBottom: 18 },
    label: { marginBottom: 8, fontFamily: fonts.semiBold, fontSize: 16, color: colors.body },
    input: {
      height: 52,
      paddingHorizontal: 16,
      borderWidth: 2,
      borderColor: colors.line,
      borderRadius: 12,
      backgroundColor: colors.fieldSoft,
      fontFamily: fonts.body,
      fontSize: 17,
      color: colors.text,
    },
    focused: { borderColor: colors.accent, backgroundColor: colors.surface },
  })
);

export default CustomInput;
