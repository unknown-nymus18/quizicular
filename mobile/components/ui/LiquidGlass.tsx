import { BlurView } from 'expo-blur';
import {
  GlassView,
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import { useEffect, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import {
  AccessibilityInfo,
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { createThemedStyles, useTheme } from '@/context/ThemeContext';

// Some iOS 26 betas have the design but not the API, and crash without the second check.
const HAS_NATIVE_GLASS = isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

// Before Android 12 blurring is too slow to do on every frame.
const CAN_BLUR = Platform.OS !== 'android' || Platform.Version >= 31;

interface Props {
  /** Rounds every layer of the glass, so set it here and not in style. */
  radius: number;
  /**
   * The BlurTargetView around whatever is behind the glass. Android needs it to
   * blur, and the glass must not be inside it. Other platforms ignore it.
   */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
  /** Uses our own glass even where iOS has its own, e.g. to compare the two. */
  forceCustom?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * A pane of glass: Apple's Liquid Glass on iOS 26 and up, and our own everywhere
 * else. Ours is a live blur with a tint, a sheen and a lit rim. Where there is no
 * blur it is nearly solid, so text on it can still be read.
 */
function LiquidGlass({ radius, blurTarget, forceCustom = false, style, children }: Props) {
  const styles = useStyles();
  const { scheme } = useTheme();
  const reduceTransparency = useReduceTransparency();
  const rounded: ViewStyle = { borderRadius: radius, borderCurve: 'continuous' };

  if (HAS_NATIVE_GLASS && !forceCustom && !reduceTransparency) {
    return (
      <GlassView colorScheme={scheme} style={[rounded, style]}>
        {children}
      </GlassView>
    );
  }

  const canBlur = CAN_BLUR && !reduceTransparency && (Platform.OS !== 'android' || !!blurTarget);
  return (
    <View style={[styles.shadow, rounded, style]}>
      {canBlur && (
        <BlurView
          tint={scheme}
          intensity={45}
          blurMethod="dimezisBlurViewSdk31Plus"
          blurTarget={blurTarget}
          style={[StyleSheet.absoluteFill, styles.clip, rounded]}
        />
      )}
      <View
        style={[
          StyleSheet.absoluteFill,
          styles.pane,
          rounded,
          !canBlur && styles.frosted,
          reduceTransparency && styles.solid,
        ]}
      />
      {children}
    </View>
  );
}

/** Follows the iOS setting. Android and web have no such setting. */
function useReduceTransparency() {
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    if (Platform.OS !== 'ios') return;
    let cancelled = false;
    AccessibilityInfo.isReduceTransparencyEnabled()
      .then((enabled) => {
        if (!cancelled) setIsOn(enabled);
      })
      .catch(() => {}); // Unknown: keep the glass.
    const listener = AccessibilityInfo.addEventListener('reduceTransparencyChanged', setIsOn);
    return () => {
      cancelled = true;
      listener.remove();
    };
  }, []);

  return isOn;
}

const useStyles = createThemedStyles(({ glass, surface }) =>
  StyleSheet.create({
    shadow: { boxShadow: glass.shadow },
    clip: { overflow: 'hidden' },
    pane: {
      pointerEvents: 'none',
      borderWidth: 1,
      borderColor: glass.line,
      backgroundColor: glass.tint,
      backgroundImage: glass.sheen,
      boxShadow: glass.rim,
    },
    frosted: { backgroundColor: glass.frosted },
    solid: { backgroundColor: surface },
  })
);

export default LiquidGlass;
