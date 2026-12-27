import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { request } from './request';

export interface QuizQuestion {
  question: string;
  choices: string[];
  answer_index: number;
  /** Missing when the question was not answered. */
  chosen_answer?: number;
  /** Why the correct answer is right. The AI may leave it out. */
  explanation?: string;
}

export interface QuizAttemptRequest {
  topic: string;
  difficulty: string;
  ai_generated_quiz: QuizQuestion[];
}

export interface GeneratedQuiz extends QuizAttemptRequest {
  /** Something to tell the user, e.g. that only part of their file was used. */
  notice?: string | null;
}

export interface QuizAttempt {
  id: number;
  topic: string;
  difficulty: string;
  /** Points out of 10. */
  score: number;
  completed_at: string;
}

class QuizApi {
  /** Generates a quiz about a topic, or from a .txt, .pdf or .docx file when given. */
  static async getQuiz(
    topic: string,
    difficulty: string,
    questions_number: number,
    file?: { uri: string; name: string }
  ) {
    let body: unknown = { topic, difficulty, questions_number };
    if (file) {
      const formData = new FormData();
      formData.append('topic', topic);
      formData.append('difficulty', difficulty);
      formData.append('questions_number', String(questions_number));
      if (Platform.OS === 'web') {
        const blob = await (await fetch(file.uri)).blob();
        formData.append('file', blob, file.name);
      } else {
        formData.append('file', new File(file.uri));
      }
      body = formData;
    }
    return request<GeneratedQuiz>('quiz/', { method: 'POST', body });
  }

  /** Stores a finished quiz. The backend works out the score (out of 10). */
  static addQuizAttempt(attempt: QuizAttemptRequest) {
    return request<{ quiz_attempt: QuizAttempt }>('quiz/attempts/', {
      method: 'POST',
      body: attempt,
    });
  }

  static getUserQuizzes() {
    return request<QuizAttempt[]>('quiz/attempts/list/');
  }
}

export default QuizApi;
