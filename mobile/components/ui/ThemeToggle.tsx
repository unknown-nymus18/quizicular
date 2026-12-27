import { Pressable, StyleSheet } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { useTheme } from '@/context/ThemeContext';

/** Switches between light and dark mode. The icon shows what you switch to. */
function ThemeToggle() {
  const { scheme, colors, setScheme } = useTheme();
  const next = scheme === 'dark' ? 'light' : 'dark';
  const line = {
    fill: 'none',
    stroke: colors.text,
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  } as const;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Switch to ${next} mode`}
      onPress={() => setScheme(next)}
      style={({ pressed }) => [styles.button, pressed && { backgroundColor: colors.band }]}>
      <Svg viewBox="0 0 24 24" width={24} height={24}>
        {next === 'dark' ? (
          <Path {...line} d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
        ) : (
          <>
            <Circle {...line} cx={12} cy={12} r={4} />
            <Path
              {...line}
              d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
            />
          </>
        )}
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 44,
    borderRadius: 8,
  },
});

export default ThemeToggle;
