import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import type { QuizQuestion } from './questions';
import { request } from './request';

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

/** A finished quiz with its questions and the user's answers. */
export interface QuizAttemptDetail extends QuizAttempt {
  quiz_data: QuizQuestion[];
}

class QuizApi {
  /** Generates a quiz about a topic, or from a .txt, .pdf or .docx file when given. */
  static async getQuiz(
    topic: string,
    difficulty: string,
    questions_number: number,
    /** Separated by commas, e.g. 'true_false,fill_blank'. */
    question_types: string,
    file?: { uri: string; name: string }
  ) {
    let body: unknown = { topic, difficulty, questions_number, question_types };
    if (file) {
      const formData = new FormData();
      formData.append('topic', topic);
      formData.append('difficulty', difficulty);
      formData.append('questions_number', String(questions_number));
      formData.append('question_types', question_types);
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

  static getUserQuiz(id: number) {
    return request<QuizAttemptDetail>(`quiz/attempts/${id}/`);
  }
}

export default QuizApi;
