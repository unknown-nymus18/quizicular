import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FormScreen from '@/components/ui/FormScreen';
import OptionPicker from '@/components/ui/OptionPicker';
import { colors, gradients } from '@/constants/theme';

const SOURCES = [
  { value: 'topic', label: 'Topic' },
  { value: 'file', label: 'Upload File' },
] as const;
const DIFFICULTIES = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
] as const;
const QUESTION_COUNTS = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
  { value: '20', label: '20' },
] as const;

/** An empty box counts as 0. Returns null for anything but a whole number up to max. */
function parseTime(text: string, max: number) {
  const trimmed = text.trim();
  if (!/^\d*$/.test(trimmed)) return null;
  const value = Number(trimmed);
  return value <= max ? value : null;
}

export default function QuizConfigScreen() {
  const router = useRouter();
  const [source, setSource] = useState<'topic' | 'file'>('topic');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [questions, setQuestions] = useState<'5' | '10' | '15' | '20'>('5');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [message, setMessage] = useState('');

  function generateQuiz() {
    const timerMinutes = parseTime(minutes, 999);
    const timerSeconds = parseTime(seconds, 59);
    if (source === 'file' || !topic.trim()) {
      setMessage('Enter a topic for your quiz.');
      return;
    }
    if (timerMinutes === null || timerSeconds === null) {
      setMessage('Time limit must be whole numbers: up to 999 minutes and 59 seconds');
      return;
    }
    setMessage('');
    router.push({
      pathname: '/quiz',
      params: {
        topic: topic.trim(),
        difficulty,
        questions,
        // 0 means no timer.
        timer: String(timerMinutes * 60 + timerSeconds),
      },
    });
  }

  return (
    <FormScreen background={gradients.quiz}>
      <View style={styles.card}>
        <Text style={styles.title}>Create Your Quiz</Text>
        <Text style={styles.subtitle}>Generate custom quizzes from any topic or document</Text>

        <OptionPicker label="Quiz source" options={SOURCES} value={source} onChange={setSource} />

        {source === 'topic' ? (
          <>
            <Text style={styles.label}>Enter a topic</Text>
            <TextInput
              accessibilityLabel="Topic"
              value={topic}
              onChangeText={setTopic}
              maxLength={200}
              placeholder="e.g., World War II, Python Programming"
              placeholderTextColor={colors.subtle}
              style={styles.input}
            />
            <Text style={styles.hint}>Enter any topic you&apos;d like to be quizzed on</Text>
          </>
        ) : (
          <>
            <Text style={styles.label}>Upload a document</Text>
            <Text style={styles.hint}>Feature is yet to be rolled out</Text>
          </>
        )}

        <Text style={styles.label}>Difficulty</Text>
        <OptionPicker
          label="Difficulty"
          options={DIFFICULTIES}
          value={difficulty}
          onChange={setDifficulty}
        />

        <Text style={styles.label}>Number of questions</Text>
        <OptionPicker
          label="Number of questions"
          options={QUESTION_COUNTS}
          value={questions}
          onChange={setQuestions}
        />

        <Text style={styles.label}>Time limit (optional)</Text>
        <View style={styles.timer}>
          <TextInput
            accessibilityLabel="Minutes"
            value={minutes}
            onChangeText={setMinutes}
            keyboardType="number-pad"
            maxLength={3}
            placeholder="0"
            placeholderTextColor={colors.subtle}
            style={[styles.input, styles.timerInput]}
          />
          <Text style={styles.unit}>min</Text>
          <TextInput
            accessibilityLabel="Seconds"
            value={seconds}
            onChangeText={setSeconds}
            keyboardType="number-pad"
            maxLength={2}
            placeholder="0"
            placeholderTextColor={colors.subtle}
            style={[styles.input, styles.timerInput]}
          />
          <Text style={styles.unit}>sec</Text>
        </View>
        <Text style={styles.hint}>Leave empty for no timer</Text>

        {message ? <ErrorMessage>{message}</ErrorMessage> : null}
        <CustomButton
          title="Generate Quiz"
          color="black"
          onPress={generateQuiz}
          style={styles.button}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 24,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
  },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center', color: colors.text },
  subtitle: {
    marginTop: 8,
    marginBottom: 24,
    fontSize: 15,
    textAlign: 'center',
    color: colors.subtle,
  },
  label: { marginTop: 20, marginBottom: 8, fontSize: 16, fontWeight: '600', color: colors.text },
  input: {
    height: 46,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.field,
    fontSize: 16,
    color: colors.text,
  },
  hint: { marginTop: 6, fontSize: 14, color: colors.subtle },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerInput: { flex: 1, minWidth: 0 },
  unit: { fontSize: 15, fontWeight: '600', color: colors.text },
  button: { marginTop: 24 },
});
