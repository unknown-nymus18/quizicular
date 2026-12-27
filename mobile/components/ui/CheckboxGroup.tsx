import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string }[];
  values: T[];
  onChange: (values: T[]) => void;
}

/** Pick any number of options. Square boxes, where OptionPicker's are round. */
function CheckboxGroup<T extends string>({ label, options, values, onChange }: Props<T>) {
  const styles = useStyles();
  return (
    <View accessibilityLabel={label}>
      {options.map((option) => {
        const isChecked = values.includes(option.value);
        return (
          <Pressable
            key={option.value}
            accessibilityRole="checkbox"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: isChecked }}
            onPress={() =>
              onChange(
                isChecked
                  ? values.filter((value) => value !== option.value)
                  : [...values, option.value]
              )
            }
            style={styles.row}>
            {({ pressed }) => (
              <>
                <View style={[styles.box, pressed && styles.pressed, isChecked && styles.checked]}>
                  {isChecked && (
                    <Svg viewBox="0 0 24 24" width={20} height={20}>
                      <Path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        fill="none"
                        stroke="black"
                        strokeWidth={3.5}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </Svg>
                  )}
                </View>
                <Text style={styles.text}>{option.label}</Text>
              </>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
    box: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 28,
      height: 28,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 8,
    },
    pressed: { backgroundColor: colors.band },
    checked: { borderColor: colors.amber, backgroundColor: colors.amber },
    text: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 18, color: colors.text },
  })
);

export default CheckboxGroup;
