import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/context/ThemeContext';

/** The Q: a ring with its amber dot at the bottom right. */
function Logo({ size }: { size: number }) {
  const { colors } = useTheme();
  return (
    // Cropped to the drawing; the original has space around it.
    <Svg viewBox="124 124 334 336" width={size} height={size}>
      <Circle cx={262} cy={262} r={118} fill="none" stroke={colors.accent} strokeWidth={40} />
      <Circle cx={411} cy={413} r={47} fill={colors.amber} />
    </Svg>
  );
}

export default Logo;
