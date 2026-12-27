/** The kinds of questions a quiz can have. The backend has the same list. */
export const QUESTION_TYPES = [
  { value: "multiple_choice", label: "Multiple choice" },
  { value: "true_false", label: "True or false" },
  { value: "fill_blank", label: "Fill in the blank" },
] as const;

export type QuestionType = (typeof QUESTION_TYPES)[number]["value"];

/** What the user answered: a choice, or typed text for fill in the blank. */
export type Answer = { chosen_answer: number } | { chosen_text: string };

interface BaseQuestion {
  /** Fill in the blank questions have _____ where the answer goes. */
  question: string;
  /** Why the correct answer is right. The AI may leave it out. */
  explanation?: string;
}

export interface ChoiceQuestion extends BaseQuestion {
  /** Missing means multiple choice. */
  type?: "multiple_choice" | "true_false";
  choices: string[];
  answer_index: number;
  /** Missing when the question was not answered. */
  chosen_answer?: number;
}

export interface BlankQuestion extends BaseQuestion {
  type: "fill_blank";
  /** Every accepted answer, the main one first. */
  answers: string[];
  /** Missing when the question was not answered. */
  chosen_text?: string;
}

export type QuizQuestion = ChoiceQuestion | BlankQuestion;

/**
 * Typed answers match whatever their capitals, accents, spacing, hyphens,
 * final punctuation or leading article. The backend decides the score with the
 * same rules (backend/quiz/questions.py): change them together.
 */
export function normalizeAnswer(text: string) {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, "") // accents
    .replace(/['\u2018\u2019]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-") // other dashes and minus signs
    .replace(/([0-9]),(?=[0-9]{3})/g, "$1") // 1,000
    // Maths: b² - 4ac, b^2-4ac
    .replace(/\^/g, "")
    .replace(/\u2044/g, "/")
    .replace(/\s*([-+*/=])\s*/g, "$1")
    .replace(/([a-z])-(?=[a-z])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[ .,;:!?]+$/, "")
    .replace(/^(the|an|a) (?=.)/, "");
}

export function isAnswered(question: QuizQuestion) {
  return question.type === "fill_blank"
    ? question.chosen_text !== undefined
    : question.chosen_answer !== undefined;
}

/** False for unanswered questions too, as they count as wrong. */
export function isCorrect(question: QuizQuestion) {
  if (question.type !== "fill_blank") {
    return question.chosen_answer === question.answer_index;
  }
  const typed = normalizeAnswer(question.chosen_text ?? "");
  return (
    typed !== "" &&
    question.answers.some((answer) => normalizeAnswer(answer) === typed)
  );
}

/** What goes in the bubble next to a choice: T or F, or A to D. */
export function choiceLetter(question: ChoiceQuestion, index: number) {
  return question.type === "true_false"
    ? question.choices[index][0]
    : String.fromCharCode(65 + index);
}

/** The question for screen readers, which skip or spell out the underscores. */
export function spokenQuestion(question: QuizQuestion) {
  return question.question.replace(/_{2,}/g, "blank");
}
