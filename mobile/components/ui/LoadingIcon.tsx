import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/context/ThemeContext';

interface Props {
  size?: number;
  /** Read out by screen readers. */
  label?: string;
}

/** The logo with its dot going round the ring. */
function LoadingIcon({ size = 96, label = 'Loading' }: Props) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const turn = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) {
      // No movement: the dot fades gently instead, so it still reads as loading.
      const fade = { duration: 1000, reduceMotion: ReduceMotion.Never };
      opacity.set(
        withRepeat(
          withSequence(withTiming(0.3, fade), withTiming(1, fade)),
          -1,
          false,
          undefined,
          ReduceMotion.Never
        )
      );
    } else {
      // One revolution, then a short rest in the Q position.
      turn.set(
        withRepeat(
          withDelay(300, withTiming(360, { duration: 1500, easing: Easing.inOut(Easing.ease) })),
          -1
        )
      );
    }
    return () => {
      cancelAnimation(turn);
      cancelAnimation(opacity);
    };
  }, [reduceMotion, turn, opacity]);

  const dotStyle = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ rotate: `${turn.get()}deg` }],
  }));

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{ width: size, height: size }}>
      <Svg viewBox="0 0 524 524" width={size} height={size}>
        <Circle cx={262} cy={262} r={118} fill="none" stroke={colors.accent} strokeWidth={40} />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, dotStyle]}>
        <Svg viewBox="0 0 524 524" width={size} height={size}>
          <Circle cx={411} cy={413} r={47} fill={colors.amber} />
        </Svg>
      </Animated.View>
    </View>
  );
}

export default LoadingIcon;
