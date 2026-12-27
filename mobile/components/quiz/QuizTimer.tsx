import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

interface Props {
  seconds: number;
  onTimeUp: () => void;
}

/** Counts down from `seconds`, starting when it first appears. */
function QuizTimer({ seconds, onTimeUp }: Props) {
  const styles = useStyles();
  const [remaining, setRemaining] = useState(seconds);
  const onTimeUpRef = useRef(onTimeUp);

  useEffect(() => {
    onTimeUpRef.current = onTimeUp;
  }, [onTimeUp]);

  useEffect(() => {
    // Compare with the clock: phones pause timers while the app is in the
    // background, and that time still counts.
    const deadline = Date.now() + seconds * 1000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        onTimeUpRef.current();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [seconds]);

  const minutes = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, '0');

  return (
    <Text
      accessibilityRole="timer"
      accessibilityLabel={`Time left ${minutes}:${secs}`}
      style={[styles.timer, remaining <= 10 && styles.low]}>
      {minutes}:{secs}
    </Text>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    timer: {
      paddingVertical: 8,
      paddingHorizontal: 18,
      borderRadius: 20,
      overflow: 'hidden',
      backgroundColor: colors.band,
      fontFamily: fonts.bold,
      fontSize: 20,
      fontVariant: ['tabular-nums'],
      color: colors.text,
    },
    low: { backgroundColor: '#c53030', color: 'white' },
  })
);

export default QuizTimer;
