import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { fonts } from '@/constants/theme';
import { createThemedStyles } from '@/context/ThemeContext';

const QUESTIONS = [
  {
    question: 'Which planet has the most known moons?',
    choices: ['Jupiter', 'Saturn', 'Uranus', 'Neptune'],
    answer: 1,
    fact: 'Saturn has more known moons than all the other planets combined.',
  },
  {
    question: 'Which part of a cell makes most of its energy?',
    choices: ['Nucleus', 'Ribosome', 'Cell wall', 'Mitochondrion'],
    answer: 3,
    fact: 'Mitochondria turn food into ATP, the fuel that cells run on.',
  },
  {
    question: 'Who wrote Things Fall Apart?',
    choices: ['Chinua Achebe', 'Wole Soyinka', 'Ama Ata Aidoo', 'Ben Okri'],
    answer: 0,
    fact: 'Chinua Achebe published it in 1958.',
  },
];

// The dot rests on the ring at the bottom right, which makes the Q.
const REST_ANGLE = Math.PI / 4;
// Share of the flight spent going round; the rest is spent landing.
const ORBIT_SHARE = 0.8;
const BUBBLE = 28;

/**
 * A real question to try, set inside the logo. The dot goes once round the
 * ring, then lands in the bubble of your answer.
 */
function SampleQuestion({ size }: { size: number }) {
  const styles = useStyles();
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const ringRef = useRef<ComponentRef<typeof View>>(null);
  const bubbleRefs = useRef<(ComponentRef<typeof View> | null)[]>([]);

  const stroke = size * 0.0375;
  const dot = size * 0.133;
  const radius = (size - stroke) / 2;

  const flight = useSharedValue(0);
  // Where the dot lands, measured from the middle of the ring.
  const target = useSharedValue({ x: 0, y: 0 });

  const dotStyle = useAnimatedStyle(() => {
    const { x, y } = target.get();
    let endAngle = Math.atan2(y, x);
    while (endAngle < REST_ANGLE + Math.PI) endAngle += 2 * Math.PI;

    const orbit = Math.min(flight.get() / ORBIT_SHARE, 1);
    const eased = orbit * orbit * (3 - 2 * orbit);
    const landing = Math.max(0, (flight.get() - ORBIT_SHARE) / (1 - ORBIT_SHARE));
    const angle = REST_ANGLE + (endAngle - REST_ANGLE) * eased;
    const onRing = { x: radius * Math.cos(angle), y: radius * Math.sin(angle) };
    return {
      transform: [
        { translateX: onRing.x + (x - onRing.x) * landing },
        { translateY: onRing.y + (y - onRing.y) * landing },
        { scale: 1 + (BUBBLE / dot - 1) * landing },
      ],
    };
  });

  const { question, choices, answer, fact } = QUESTIONS[index];

  function choose(choice: number) {
    if (chosen !== null) return;
    setChosen(choice);
    const ring = ringRef.current;
    const bubble = bubbleRefs.current[choice];
    if (reduceMotion || !ring || !bubble) {
      setLanded(true);
      return;
    }
    ring.measureInWindow((ringX, ringY) => {
      bubble.measureInWindow((bubbleX, bubbleY) => {
        target.set({
          x: bubbleX + BUBBLE / 2 - (ringX + size / 2),
          y: bubbleY + BUBBLE / 2 - (ringY + size / 2),
        });
        flight.set(
          withTiming(1, { duration: 1100, easing: Easing.linear }, (finished) => {
            if (finished) scheduleOnRN(setLanded, true);
          })
        );
      });
    });
  }

  function nextQuestion() {
    flight.set(0);
    setChosen(null);
    setLanded(false);
    setIndex((i) => (i + 1) % QUESTIONS.length);
  }

  return (
    <View style={styles.sample}>
      <View ref={ringRef} collapsable={false} style={[styles.center, { width: size, height: size }]}>
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.ring,
            { borderWidth: stroke, borderRadius: size / 2 },
          ]}
        />
        {/* Text stays close to its set size here, so it fits inside the ring */}
        <View style={{ width: size * 0.66 }}>
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.15}
            style={[styles.question, { fontSize: size * 0.052, lineHeight: size * 0.061 }]}>
            {question}
          </Text>
          {choices.map((choice, i) => {
            const isAnswer = landed && i === answer;
            const isChosen = landed && i === chosen;
            return (
              <Pressable
                key={choice}
                accessibilityRole="button"
                accessibilityState={{ selected: chosen === i }}
                disabled={chosen !== null}
                onPress={() => choose(i)}
                style={[styles.choice, { minHeight: Math.max(36, size * 0.105) }]}>
                {({ pressed }) => (
                  <>
                    <View
                      ref={(view) => {
                        bubbleRefs.current[i] = view;
                      }}
                      collapsable={false}
                      style={[
                        styles.bubble,
                        pressed && styles.pressedBubble,
                        isAnswer && styles.answerBubble,
                        isChosen && styles.chosenBubble,
                      ]}>
                      <Text
                        maxFontSizeMultiplier={1.15}
                        style={[
                          styles.letter,
                          isAnswer && styles.answerLetter,
                          isChosen && styles.chosenLetter,
                        ]}>
                        {'ABCD'[i]}
                      </Text>
                    </View>
                    <Text
                      maxFontSizeMultiplier={1.15}
                      style={[
                        styles.choiceText,
                        isAnswer && styles.answerText,
                        isChosen && !isAnswer && styles.wrongText,
                      ]}>
                      {choice}
                    </Text>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>
        {!landed && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.dot,
              {
                left: (size - dot) / 2,
                top: (size - dot) / 2,
                width: dot,
                height: dot,
              },
              dotStyle,
            ]}>
            {/* The gap between dot and ring, in the page's background colour */}
            <View style={[styles.gap, { inset: -stroke / 2, borderRadius: size }]} />
            <View style={[StyleSheet.absoluteFill, styles.dotFill, { borderRadius: dot / 2 }]} />
          </Animated.View>
        )}
      </View>

      <View style={styles.result}>
        <Text style={styles.resultText} accessibilityLiveRegion="polite">
          {landed
            ? `${chosen === answer ? 'Correct.' : `The answer is ${choices[answer]}.`} ${fact}`
            : 'Pick an answer to try it out.'}
        </Text>
        {landed && (
          <Pressable accessibilityRole="button" onPress={nextQuestion} style={styles.next}>
            <Text style={styles.nextText}>Try another question</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    sample: { alignItems: 'center' },
    center: { alignItems: 'center', justifyContent: 'center' },
    ring: { borderColor: colors.accent },
    dot: { position: 'absolute' },
    gap: { position: 'absolute', backgroundColor: colors.pageSolid },
    dotFill: { backgroundColor: colors.amber },
    question: { marginBottom: 6, fontFamily: fonts.headingSemiBold, color: colors.text },
    choice: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    bubble: {
      alignItems: 'center',
      justifyContent: 'center',
      width: BUBBLE,
      height: BUBBLE,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: BUBBLE / 2,
    },
    letter: { fontFamily: fonts.semiBold, fontSize: 14, color: colors.accent },
    choiceText: { flexShrink: 1, fontFamily: fonts.body, fontSize: 16, color: colors.text },
    pressedBubble: { backgroundColor: colors.band },
    answerBubble: { backgroundColor: colors.accent },
    answerLetter: { color: colors.pageSolid },
    answerText: { fontFamily: fonts.bold },
    chosenBubble: { borderColor: colors.amber, backgroundColor: colors.amber },
    chosenLetter: { color: 'black' },
    wrongText: { textDecorationLine: 'line-through' },
    // Room for the longest result, so the page doesn't jump
    result: { alignItems: 'center', minHeight: 112, marginTop: 20 },
    resultText: {
      maxWidth: 360,
      fontFamily: fonts.body,
      fontSize: 17,
      lineHeight: 24,
      textAlign: 'center',
      color: colors.text,
    },
    next: { justifyContent: 'center', minHeight: 44, paddingHorizontal: 12 },
    nextText: {
      fontFamily: fonts.semiBold,
      fontSize: 17,
      textDecorationLine: 'underline',
      color: colors.accent,
    },
  })
);

export default SampleQuestion;
