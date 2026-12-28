import {
  BottomTabBarHeightCallbackContext,
  type BottomTabBarProps,
} from 'expo-router/js-tabs';
import {
  use,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  Keyboard,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { GestureDetector, GestureHandlerRootView, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';

import LiquidGlass from './LiquidGlass';

const BAR_HEIGHT = 64;
const BAR_MAX_WIDTH = 480;
/** The space between the droplet and the edge of the bar. */
const PADDING = 6;
const DROPLET_HEIGHT = BAR_HEIGHT - 2 * PADDING;
const GLOW_SIZE = 180;

// The droplet's front edge runs ahead and its back edge catches up. The difference
// between these two is what stretches it.
const FRONT = { mass: 1, stiffness: 420, damping: 32 };
const BACK = { mass: 1, stiffness: 170, damping: 21 };
const LIFT = { mass: 1, stiffness: 380, damping: 20 };

/** The space the bar covers at the bottom of the screen, with the gap under it. */
export const tabBarHeight = (bottomInset: number) => BAR_HEIGHT + tabBarGap(bottomInset);
const tabBarGap = (bottomInset: number) => Math.max(bottomInset, 12);

interface Props extends BottomTabBarProps {
  /** The BlurTargetView around the open tab. See LiquidGlass. */
  blurTarget?: RefObject<ComponentRef<typeof View> | null>;
}

/**
 * A floating glass tab bar. A droplet marks the open tab: it flows to the tab you
 * press, or you can drag it there. While you touch the bar, the droplet swells,
 * magnifies the icon under it, and a light follows your finger.
 */
function GlassTabBar({ state, descriptors, emitter, navigateToTab, insets, blurTarget }: Props) {
  const styles = useStyles();
  const { width: screenWidth } = useWindowDimensions();
  const keyboardShown = useKeyboardShown();
  const reduceMotion = useReducedMotion();
  const onHeightChange = use(BottomTabBarHeightCallbackContext);
  const { index, routes } = state;
  const count = routes.length;
  const gap = tabBarGap(insets.bottom);
  const height = tabBarHeight(insets.bottom);

  // Known before the first layout, so the droplet starts in the right place.
  const side = Math.max(16, insets.left, insets.right, (screenWidth - BAR_MAX_WIDTH) / 2);
  const tabWidth = Math.max(0, screenWidth - 2 * side - 2 * PADDING) / count;

  // The droplet's edges, measured in tabs so that they survive a rotation.
  const left = useSharedValue(index);
  const right = useSharedValue(index + 1);
  const isDragging = useSharedValue(false);
  /** 0 when nothing touches the bar, 1 when something does. */
  const lift = useSharedValue(0);
  const touchX = useSharedValue(0);
  const hidden = useSharedValue(0);
  /** Whether the current press turned into a drag. */
  const wasDragged = useRef(false);

  function flowTo(start: number) {
    'worklet';
    const isGoingRight = start > (left.get() + right.get() - 1) / 2;
    left.set(withSpring(start, isGoingRight ? BACK : FRONT));
    right.set(withSpring(start + 1, isGoingRight ? FRONT : BACK));
  }

  useEffect(() => {
    // The finger decides while it is dragging.
    if (!isDragging.get()) flowTo(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the tab changes
  }, [index]);

  useEffect(() => onHeightChange?.(height), [height, onHeightChange]);

  useEffect(() => {
    hidden.set(withTiming(keyboardShown ? 1 : 0, { duration: 220 }));
  }, [keyboardShown, hidden]);

  function select(next: number) {
    const route = routes[next];
    const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
    if (next === index) return;
    if (event.defaultPrevented) flowTo(index);
    else navigateToTab(route.key);
  }

  function endDrag(next: number) {
    wasDragged.current = true;
    select(next);
  }

  function press(next: number) {
    // Phones cancel the press when a drag starts. Browsers still click the tab it
    // started on, which would undo the drag.
    if (Platform.OS === 'web' && wasDragged.current) return;
    select(next);
  }

  const pan = usePanGesture({
    activeOffsetX: [-8, 8],
    onBegin: (event) => {
      'worklet';
      touchX.set(event.x);
      lift.set(withSpring(1, LIFT));
    },
    onActivate: () => {
      'worklet';
      isDragging.set(true);
    },
    onUpdate: (event) => {
      'worklet';
      touchX.set(event.x);
      // Past the first and last tab it follows less and less.
      const start = (event.x - PADDING) / tabWidth - 0.5;
      const last = count - 1;
      const within = Math.min(Math.max(start, 0), last);
      const past = start - within;
      flowTo(within + (0.22 * past) / (1 + Math.abs(past)));
    },
    onDeactivate: (event) => {
      'worklet';
      isDragging.set(false);
      if (event.canceled) {
        flowTo(index);
        return;
      }
      // A flick carries on a little further than the finger went.
      const start = (event.x + event.velocityX * 0.08 - PADDING) / tabWidth - 0.5;
      const next = Math.min(Math.max(Math.round(start), 0), count - 1);
      flowTo(next);
      scheduleOnRN(endDrag, next);
    },
    onFinalize: () => {
      'worklet';
      lift.set(withSpring(0, LIFT));
    },
  });

  const growth = reduceMotion ? 0 : 1;
  const center = useDerivedValue(() => (left.get() + right.get() - 1) / 2);

  const barStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hidden.get() * (height + 24) },
      { scale: 1 + 0.02 * lift.get() * growth },
    ],
  }));
  const dropletStyle = useAnimatedStyle(() => {
    // The springs can briefly pull the edges past each other.
    const length = Math.max(right.get() - left.get(), 0.5);
    // A longer droplet is thinner, a squeezed one is taller.
    const thickness = Math.min(Math.max(1 - 0.28 * (length - 1), 0.72), 1.1);
    const swell = lift.get() * growth;
    const width = length * tabWidth + 10 * swell;
    const dropletHeight = (DROPLET_HEIGHT + 14 * swell) * thickness;
    return {
      width,
      height: dropletHeight,
      borderRadius: dropletHeight / 2,
      transform: [
        { translateX: PADDING + (center.get() + 0.5) * tabWidth - width / 2 },
        { translateY: (BAR_HEIGHT - dropletHeight) / 2 },
      ],
    };
  });
  // The droplet is a flat tint at rest, and turns to clear glass when lifted.
  const restStyle = useAnimatedStyle(() => ({ opacity: 1 - 0.65 * lift.get() }));
  const glassStyle = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * lift.get() }));
  const glowStyle = useAnimatedStyle(() => ({
    opacity: lift.get(),
    transform: [{ translateX: touchX.get() - GLOW_SIZE / 2 }],
  }));

  return (
    <GestureHandlerRootView
      style={[styles.root, { left: side, right: side, height }]}
      pointerEvents={keyboardShown ? 'none' : 'box-none'}>
      <GestureDetector gesture={pan}>
        <Animated.View
          role="tablist"
          accessibilityElementsHidden={keyboardShown}
          importantForAccessibility={keyboardShown ? 'no-hide-descendants' : 'auto'}
          style={[styles.bar, { marginBottom: gap }, barStyle]}>
          <LiquidGlass
            radius={BAR_HEIGHT / 2}
            blurTarget={blurTarget}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.glowClip}>
            <Animated.View style={[styles.glow, glowStyle]} />
          </View>
          <Animated.View testID="droplet" style={[styles.droplet, dropletStyle]}>
            <Animated.View style={[styles.dropletLayer, styles.dropletRest, restStyle]} />
            <Animated.View style={[styles.dropletLayer, styles.dropletGlass, glassStyle]} />
          </Animated.View>
          {routes.map((route, position) => {
            const { options } = descriptors[route.key];
            const label = options.title ?? route.name;
            return (
              <Tab
                key={route.key}
                label={label}
                accessibilityLabel={
                  Platform.OS === 'ios' ? `${label}, tab, ${position + 1} of ${count}` : label
                }
                focused={position === index}
                position={position}
                center={center}
                lift={lift}
                growth={growth}
                icon={(color, focused) => options.tabBarIcon?.({ color, focused, size: 24 })}
                onPressIn={() => {
                  wasDragged.current = false;
                }}
                onPress={() => press(position)}
                onLongPress={() => emitter.emit({ type: 'tabLongPress', target: route.key })}
              />
            );
          })}
        </Animated.View>
      </GestureDetector>
    </GestureHandlerRootView>
  );
}

interface TabProps {
  label: string;
  accessibilityLabel: string;
  focused: boolean;
  position: number;
  /** Where the droplet is, in tabs. */
  center: SharedValue<number>;
  lift: SharedValue<number>;
  growth: number;
  icon: (color: string, focused: boolean) => ReactNode;
  onPressIn: () => void;
  onPress: () => void;
  onLongPress: () => void;
}

/** Takes on the accent colour, and grows, by how much of the droplet is over it. */
function Tab({
  label,
  accessibilityLabel,
  focused,
  position,
  center,
  lift,
  growth,
  icon,
  onPressIn,
  onPress,
  onLongPress,
}: TabProps) {
  const styles = useStyles();
  const { colors } = useTheme();
  const covered = useDerivedValue(() => Math.max(0, 1 - Math.abs(center.get() - position)));

  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 + 0.16 * covered.get() * lift.get() * growth }],
  }));
  const activeStyle = useAnimatedStyle(() => ({ opacity: covered.get() }));
  const inactiveStyle = useAnimatedStyle(() => ({ opacity: 1 - covered.get() }));

  const face = (color: string, isActive: boolean) => (
    <>
      {icon(color, isActive)}
      <Text numberOfLines={1} maxFontSizeMultiplier={1.2} style={[styles.label, { color }]}>
        {label}
      </Text>
    </>
  );

  return (
    <Pressable
      role={Platform.OS === 'ios' ? 'button' : 'tab'}
      aria-label={accessibilityLabel}
      aria-selected={focused}
      accessibilityShowsLargeContentViewer
      accessibilityLargeContentTitle={label}
      onPressIn={onPressIn}
      onPress={onPress}
      onLongPress={onLongPress}
      style={styles.tab}>
      <Animated.View style={contentStyle}>
        <Animated.View style={[styles.face, inactiveStyle]}>
          {face(colors.textSoft, false)}
        </Animated.View>
        {/* The same again in the accent colour, faded in on top */}
        <Animated.View
          aria-hidden
          style={[StyleSheet.absoluteFill, styles.face, activeStyle]}>
          {face(colors.accent, true)}
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function useKeyboardShown() {
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    // Only iOS says so before the keyboard moves.
    const when = Platform.OS === 'ios' ? 'Will' : 'Did';
    const listeners = [
      Keyboard.addListener(`keyboard${when}Show`, () => setIsShown(true)),
      Keyboard.addListener(`keyboard${when}Hide`, () => setIsShown(false)),
    ];
    return () => listeners.forEach((listener) => listener.remove());
  }, []);

  return isShown;
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    root: { position: 'absolute', bottom: 0 },
    // The droplet is placed from the left, so the tabs always run that way too.
    bar: {
      flexDirection: 'row',
      height: BAR_HEIGHT,
      padding: PADDING,
      // Not a valid style on web, where the page is always left to right.
      ...(Platform.OS !== 'web' && { direction: 'ltr' as const }),
    },
    glowClip: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      borderRadius: BAR_HEIGHT / 2,
      pointerEvents: 'none',
    },
    glow: {
      position: 'absolute',
      top: (BAR_HEIGHT - GLOW_SIZE) / 2,
      left: 0,
      width: GLOW_SIZE,
      height: GLOW_SIZE,
      backgroundImage: colors.glass.glow,
    },
    droplet: { position: 'absolute', top: 0, left: 0, pointerEvents: 'none' },
    dropletLayer: { ...StyleSheet.absoluteFill, borderRadius: BAR_HEIGHT },
    dropletRest: { backgroundColor: colors.plum(0.1) },
    dropletGlass: {
      borderWidth: 1,
      borderColor: colors.glass.line,
      backgroundImage: colors.glass.sheen,
      boxShadow: `${colors.glass.rim}, ${colors.glass.dropletShadow}`,
    },
    tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    face: { alignItems: 'center' },
    label: { fontFamily: fonts.semiBold, fontSize: 11, lineHeight: 14 },
  })
);

export default GlassTabBar;
