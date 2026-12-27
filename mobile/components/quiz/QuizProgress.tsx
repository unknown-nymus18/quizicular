import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SIZE = 72;
const RADIUS = 118;
const LENGTH = 2 * Math.PI * RADIUS;

interface Props {
  /** Questions answered so far. */
  answered: number;
  /** The question on screen, starting at 1. */
  questionNumber: number;
  total: number;
}

/** The logo, drawn as you go: the last answer brings the dot home to make the Q. */
function QuizProgress({ answered, questionNumber, total }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const done = useSharedValue(answered / total);

  useEffect(() => {
    // Jumps straight there when the phone is set to reduce motion.
    done.set(
      withTiming(answered / total, { duration: 900, easing: Easing.inOut(Easing.ease) })
    );
  }, [answered, total, done]);

  const lineProps = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * (1 - done.get()) }));
  const dotStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${done.get() * 360}deg` }],
  }));

  const ring = { cx: 262, cy: 262, r: RADIUS, fill: 'none', strokeWidth: 40 };
  return (
    <View style={styles.progress}>
      <View
        style={styles.drawing}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        {/* Starts at the bottom right, where the logo's dot rests */}
        <View style={styles.ring}>
          <Svg viewBox="0 0 524 524" width={SIZE} height={SIZE}>
            <Circle {...ring} stroke={colors.plum(0.16)} />
            <AnimatedCircle
              {...ring}
              stroke={colors.accent}
              strokeDasharray={[LENGTH, LENGTH]}
              animatedProps={lineProps}
            />
          </Svg>
        </View>
        <Animated.View style={[StyleSheet.absoluteFill, dotStyle]}>
          <Svg viewBox="0 0 524 524" width={SIZE} height={SIZE}>
            <Circle cx={411} cy={413} r={47} fill={colors.amber} />
          </Svg>
        </Animated.View>
      </View>
      <Text style={styles.text}>
        Question {questionNumber} of {total}
      </Text>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    progress: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      // Lines the ring up with the question; the drawing has space around it
      marginLeft: -16,
    },
    drawing: { width: SIZE, height: SIZE },
    ring: { transform: [{ rotate: '45deg' }] },
    text: { flexShrink: 1, fontFamily: fonts.semiBold, fontSize: 18, color: colors.text },
  })
);

export default QuizProgress;
