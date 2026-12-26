import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { colors } from '@/constants/theme';

interface Props extends TextInputProps {
  label: string;
}

function CustomInput({ label, ...inputProps }: Props) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.subtle}
        {...inputProps}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.focused]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { marginBottom: 16 },
  label: { marginBottom: 6, fontSize: 15, fontWeight: '600', color: colors.text },
  input: {
    height: 46,
    paddingHorizontal: 12,
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 6,
    backgroundColor: '#fafafc',
    fontSize: 16,
    color: colors.text,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: 'white',
    boxShadow: '0 0 12px rgba(121, 40, 202, 0.2)',
  },
});

export default CustomInput;
