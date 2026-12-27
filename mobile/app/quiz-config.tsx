import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import CustomButton from '@/components/ui/CustomButton';
import CheckboxGroup from '@/components/ui/CheckboxGroup';
import FormScreen from '@/components/ui/FormScreen';
import OptionPicker from '@/components/ui/OptionPicker';
import { fonts } from '@/constants/theme';
import { createThemedStyles, useTheme } from '@/context/ThemeContext';
import { QUESTION_TYPES, type QuestionType } from '@/scripts/questions';

const FILE_EXTENSIONS = /\.(txt|pdf|docx)$/i;
const FILE_MIME_TYPES = [
  'text/plain',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const SOURCES = [
  { value: 'topic', label: 'Topic' },
  { value: 'file', label: 'Upload a file' },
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
  const styles = useStyles();
  const { colors } = useTheme();
  const router = useRouter();
  // The home screen can fill in the topic or open the file upload.
  const params = useLocalSearchParams<{ topic?: string; source?: string }>();
  const [source, setSource] = useState<'topic' | 'file'>(
    params.source === 'file' ? 'file' : 'topic'
  );
  const [topic, setTopic] = useState(params.topic ?? '');
  const topicRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [file, setFile] = useState<{ uri: string; name: string } | null>(null);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [questions, setQuestions] = useState<'5' | '10' | '15' | '20'>('5');
  const [types, setTypes] = useState<QuestionType[]>(['multiple_choice']);
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [message, setMessage] = useState('');

  function changeSource(next: 'topic' | 'file') {
    setSource(next);
    setMessage('');
  }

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

  function createQuiz() {
    // A quiz from a file is named after the file.
    const quizTopic = source === 'file' ? file?.name.replace(FILE_EXTENSIONS, '') : topic.trim();
    const timerMinutes = parseTime(minutes, 999);
    const timerSeconds = parseTime(seconds, 59);
    if (!quizTopic) {
      setMessage(source === 'file' ? 'Choose a file for your quiz.' : 'Enter a topic for your quiz.');
      if (source === 'topic') topicRef.current?.focus();
      return;
    }
    if (types.length === 0) {
      setMessage('Choose at least one type of question.');
      return;
    }
    if (timerMinutes === null || timerSeconds === null) {
      setMessage('Use whole numbers for the time limit: up to 999 minutes and 59 seconds.');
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
        types: types.join(),
        // 0 means no timer.
        timer: String(timerMinutes * 60 + timerSeconds),
      },
    });
  }

  return (
    <FormScreen>
      <Text accessibilityRole="header" style={styles.title}>
        Create your quiz
      </Text>

      <OptionPicker
        look="switch"
        label="Make the quiz from"
        options={SOURCES}
        value={source}
        onChange={changeSource}
      />

      {source === 'topic' ? (
        <TextInput
          ref={topicRef}
          accessibilityLabel="Topic"
          value={topic}
          onChangeText={(text) => {
            setTopic(text);
            setMessage('');
          }}
          maxLength={200}
          placeholder="What are you studying?"
          placeholderTextColor={colors.muted}
          style={styles.topic}
        />
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={chooseFile}
          style={({ pressed }) => [
            styles.file,
            file && styles.fileChosen,
            pressed && styles.filePressed,
          ]}>
          <Text style={styles.fileName}>{file ? file.name : 'Tap to choose a file'}</Text>
          <Text style={styles.hint}>
            {file
              ? 'Tap to choose another file'
              : 'A .txt, .pdf or .docx file. The quiz covers its first 12,000 characters, about 2,000 words.'}
          </Text>
        </Pressable>
      )}

      <Text style={styles.label}>Difficulty</Text>
      <OptionPicker
        look="dots"
        label="Difficulty"
        options={DIFFICULTIES}
        value={difficulty}
        onChange={setDifficulty}
      />

      <Text style={styles.label}>Questions</Text>
      <OptionPicker
        look="bubbles"
        label="Questions"
        options={QUESTION_COUNTS}
        value={questions}
        onChange={setQuestions}
      />

      <Text style={styles.label}>Types</Text>
      <CheckboxGroup
        label="Types"
        options={QUESTION_TYPES}
        values={types}
        onChange={(next) => {
          setTypes(next);
          setMessage('');
        }}
      />

      <Text style={styles.label}>Time limit</Text>
      <View style={styles.time}>
        <TextInput
          accessibilityLabel="Minutes"
          value={minutes}
          onChangeText={setMinutes}
          keyboardType="number-pad"
          maxLength={3}
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={styles.timeInput}
        />
        <Text style={styles.unit}>min</Text>
        <TextInput
          accessibilityLabel="Seconds"
          value={seconds}
          onChangeText={setSeconds}
          keyboardType="number-pad"
          maxLength={2}
          placeholder="0"
          placeholderTextColor={colors.muted}
          style={[styles.timeInput, styles.secondsInput]}
        />
        <Text style={styles.unit}>sec</Text>
      </View>
      <Text style={styles.hint}>Leave empty for no limit.</Text>

      {/* Above the button, so it is visible on small phones. */}
      {message ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {message}
        </Text>
      ) : null}
      <CustomButton title="Create quiz" onPress={createQuiz} style={styles.button} />
    </FormScreen>
  );
}

const useStyles = createThemedStyles((colors) =>
  StyleSheet.create({
    title: {
      marginBottom: 24,
      fontFamily: fonts.heading,
      fontSize: 40,
      lineHeight: 42,
      letterSpacing: -1.2,
      color: colors.text,
    },
    topic: {
      height: 68,
      marginTop: 16,
      paddingHorizontal: 20,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 16,
      backgroundColor: colors.surface,
      fontFamily: fonts.body,
      fontSize: 20,
      color: colors.text,
    },
    file: {
      marginTop: 16,
      paddingVertical: 24,
      paddingHorizontal: 20,
      borderWidth: 2,
      borderStyle: 'dashed',
      borderColor: colors.accent,
      borderRadius: 16,
      backgroundColor: colors.surface,
    },
    fileChosen: { borderStyle: 'solid' },
    filePressed: { backgroundColor: colors.surfaceHover },
    fileName: { fontFamily: fonts.semiBold, fontSize: 20, color: colors.text },
    hint: {
      marginTop: 8,
      fontFamily: fonts.body,
      fontSize: 16,
      lineHeight: 23,
      color: colors.textSoft,
    },
    label: {
      marginTop: 28,
      marginBottom: 8,
      fontFamily: fonts.headingSemiBold,
      fontSize: 22,
      color: colors.text,
    },
    time: { flexDirection: 'row', alignItems: 'center', gap: 10 },
    timeInput: {
      width: 84,
      height: 56,
      paddingHorizontal: 14,
      borderWidth: 2,
      borderColor: colors.accent,
      borderRadius: 12,
      backgroundColor: colors.surface,
      fontFamily: fonts.semiBold,
      fontSize: 18,
      color: colors.text,
    },
    secondsInput: { marginLeft: 10 },
    unit: { fontFamily: fonts.medium, fontSize: 18, color: colors.text },
    button: { marginTop: 28 },
    error: {
      marginTop: 24,
      fontFamily: fonts.semiBold,
      fontSize: 18,
      lineHeight: 25,
      color: colors.wrong,
    },
  })
);
