import type { QuizQuestion } from "../lib/questions";
import { isUnauthorizedStatus, notifyUnauthorized } from "./authEvents";

export interface QuizAttemptRequest {
  topic: string;
  difficulty: string;
  ai_generated_quiz: QuizQuestion[];
}

/** A finished quiz from the user's history, with its questions and answers. */
export interface QuizAttemptDetail {
  id: number;
  topic: string;
  difficulty: string;
  completed_at: string;
  quiz_data: QuizQuestion[];
}

class QuizApi {
  static baseUrl = (import.meta.env.VITE_API_BASE_URL || "") + "/api/quiz/";

  /** Generates a quiz about a topic, or from a .txt, .pdf or .docx file when given. */
  static getQuiz(
    topic: string,
    difficulty: string,
    questions_number: number,
    /** Separated by commas, e.g. "true_false,fill_blank". */
    question_types: string,
    file?: File,
  ) {
    if (file) {
      const formData = new FormData();
      formData.append("topic", topic);
      formData.append("difficulty", difficulty);
      formData.append("questions_number", String(questions_number));
      formData.append("question_types", question_types);
      formData.append("file", file);
      // No Content-Type header: the browser sets it for uploads.
      return fetch(`${this.baseUrl}`, {
        method: "POST",
        body: formData,
        credentials: "include",
      }).then((response) => this.handleResponse(response));
    }

    return fetch(`${this.baseUrl}`, {
      method: "POST",
      body: JSON.stringify({
        topic,
        difficulty,
        questions_number,
        question_types,
      }),
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    }).then((response) => this.handleResponse(response));
  }

  /** Stores a finished quiz. The backend works out the score (out of 10). */
  static addQuizAttempt(request_data: QuizAttemptRequest) {
    return fetch(`${this.baseUrl}attempts/`, {
      method: "POST",
      body: JSON.stringify(request_data),
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    }).then((response) => this.handleResponse(response));
  }

  static getUserQuizzes() {
    return fetch(`${this.baseUrl}attempts/list/`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    }).then((response) => this.handleResponse(response));
  }

  static getUserQuiz(id: number): Promise<QuizAttemptDetail> {
    return fetch(`${this.baseUrl}attempts/${id}/`, {
      credentials: "include",
    }).then((response) => this.handleResponse(response));
  }

  static handleResponse<T = any>(response: Response): Promise<T> {
    if (response.ok) {
      return response.json() as Promise<T>;
    } else {
      if (isUnauthorizedStatus(response.status)) {
        notifyUnauthorized(); // the server no longer sees us as logged in
      }
      // Throw error with status code for better error handling
      let errorMessage = "Login failed";

      switch (response.status) {
        case 400:
          // The backend explains what is wrong, e.g. that a file is too long.
          return response
            .json()
            .catch(() => null)
            .then((body) => {
              throw new Error(
                body?.error ?? "Invalid request. Please check your input.",
              );
            });
        case 401:
          errorMessage = "Invalid email or password. Please try again.";
          break;
        case 403:
          errorMessage = "Access denied.";
          break;
        case 404:
          errorMessage = "Service not found. Please contact support.";
          break;
        case 500:
          errorMessage = "Server error. Please try again later.";
          break;
        default:
          errorMessage = `Request failed (${response.status}). Please try again.`;
      }

      throw new Error(errorMessage);
    }
  }
}

export default QuizApi;
