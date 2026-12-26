import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import ErrorMessage from '@/components/ui/ErrorMessage';
import FormScreen from '@/components/ui/FormScreen';
import OptionPicker from '@/components/ui/OptionPicker';
import { colors, gradients } from '@/constants/theme';

const FILE_EXTENSIONS = /\.(txt|pdf|docx)$/i;
const FILE_MIME_TYPES = [
  'text/plain',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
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
  const [file, setFile] = useState<{ uri: string; name: string } | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [questions, setQuestions] = useState<'5' | '10' | '15' | '20'>('5');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [message, setMessage] = useState('');

  async function chooseFile() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: FILE_MIME_TYPES,
        base64: false,
      });
      if (result.canceled) return;
      const [chosen] = result.assets;
      if (!FILE_EXTENSIONS.test(chosen.name)) {
        setMessage('Only .txt, .pdf and .docx files are supported.');
        return;
      }
      setMessage('');
      setFile({ uri: chosen.uri, name: chosen.name });
    } catch {
      setMessage('The file could not be opened.');
    }
  }

  function generateQuiz() {
    // A quiz from a file is named after the file.
    const quizTopic = source === 'file' ? file?.name.replace(FILE_EXTENSIONS, '') : topic.trim();
    const timerMinutes = parseTime(minutes, 999);
    const timerSeconds = parseTime(seconds, 59);
    if (!quizTopic) {
      setMessage(source === 'file' ? 'Choose a file.' : 'Enter a topic for your quiz.');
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
        topic: quizTopic,
        ...(source === 'file' && file ? { fileUri: file.uri, fileName: file.name } : {}),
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
            <Pressable
              accessibilityRole="button"
              onPress={chooseFile}
              style={({ pressed }) => [
                styles.fileArea,
                file && styles.fileChosen,
                pressed && styles.filePressed,
              ]}>
              <Text style={styles.fileName}>{file ? file.name : 'Tap to choose a file'}</Text>
              <Text style={styles.fileHint}>
                {file
                  ? 'Tap to choose another file'
                  : '.txt, .pdf or .docx. Uses the first 12,000 characters (about 2,000 words)'}
              </Text>
            </Pressable>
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
  // The dashed box from the web app.
  fileArea: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#c8c8d2',
    borderRadius: 12,
    backgroundColor: '#f8fafc',
  },
  fileChosen: { borderStyle: 'solid', borderColor: colors.primary, backgroundColor: '#f5f7ff' },
  filePressed: { opacity: 0.6 },
  fileName: { fontSize: 16, fontWeight: '600', textAlign: 'center', color: colors.text },
  fileHint: { marginTop: 4, fontSize: 14, textAlign: 'center', color: colors.subtle },
  timer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timerInput: { flex: 1, minWidth: 0 },
  unit: { fontSize: 15, fontWeight: '600', color: colors.text },
  button: { marginTop: 24 },
});
