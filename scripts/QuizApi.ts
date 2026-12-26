import { request } from './request';

export interface QuizQuestion {
  question: string;
  choices: string[];
  answer_index: number;
  /** Missing when the question was not answered. */
  chosen_answer?: number;
}

export interface QuizAttemptRequest {
  topic: string;
  difficulty: string;
  ai_generated_quiz: QuizQuestion[];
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
  static getQuiz(topic: string, difficulty: string, questions_number: number) {
    return request<QuizAttemptRequest>('quiz/', {
      method: 'POST',
      body: { topic, difficulty, questions_number },
    });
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
