import { useState } from "react";
import "../../styles/quiz/quiz-choice.css";
import "../../styles/quiz/quiz-review.css";
import {
  choiceLetter,
  isAnswered,
  isCorrect,
  spokenQuestion,
  type QuizQuestion,
} from "../../lib/questions";

interface Props {
  questions: QuizQuestion[];
  /** Shown under the title. */
  details?: string;
  title?: string;
  backLabel?: string;
  onBack: () => void;
}

/** Every choice, or what was typed and the answer when that was wrong. */
function reviewRows(question: QuizQuestion) {
  if (question.type === "fill_blank") {
    const isRight = isCorrect(question);
    const typed = {
      bubble: isRight ? "\u2713" : "\u2717",
      text: question.chosen_text,
      state: isRight ? "is-right" : "is-wrong",
      label: "Your answer",
    };
    const answer = {
      bubble: "\u2713",
      text: question.answers[0],
      state: "is-right",
      label: "Correct answer",
    };
    if (isRight) return [typed];
    return isAnswered(question) ? [typed, answer] : [answer];
  }
  return question.choices.map((text, index) => {
    const isAnswer = index === question.answer_index;
    const isChosen = index === question.chosen_answer;
    return {
      bubble: choiceLetter(question, index),
      text,
      state: isAnswer ? "is-right" : isChosen ? "is-wrong" : "",
      label: isChosen ? "Your answer" : isAnswer ? "Correct answer" : null,
    };
  });
}

/** Every question of a finished quiz, with the user's answer and the correct one. */
function QuizReview({
  questions,
  title = "Review your answers",
  details,
  backLabel = "Back to results",
  onBack,
}: Props) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const correct = questions.filter(isCorrect).length;

  return (
    <div className="quiz-review">
      <h1>{title}</h1>
      {details && <p className="quiz-review-details">{details}</p>}
      <p className="quiz-review-score">
        {correct} of {questions.length} correct
      </p>
      {correct < questions.length && (
        <button
          type="button"
          className="quiz-review-filter"
          aria-pressed={onlyWrong}
          onClick={() => setOnlyWrong(!onlyWrong)}
        >
          <span aria-hidden="true" />
          Show only wrong answers ({questions.length - correct})
        </button>
      )}
      <ol className="quiz-review-list">
        {questions.map((question, questionIndex) => {
          const isRight = isCorrect(question);
          // Unanswered questions count as wrong, as they do in the score.
          if (onlyWrong && isRight) return null;
          const result = isRight
            ? "Correct"
            : !isAnswered(question)
              ? "Not answered"
              : "Wrong";
          return (
            <li key={questionIndex}>
              <div className="quiz-review-header">
                <span>Question {questionIndex + 1}</span>
                <span className={isRight ? "is-right" : "is-wrong"}>
                  {isRight ? "\u2713" : "\u2717"} {result}
                </span>
              </div>
              <h2 aria-label={spokenQuestion(question)}>{question.question}</h2>
              <ul className="quiz-choices">
                {reviewRows(question).map((row, index) => (
                  <li className={`quiz-choice ${row.state}`} key={index}>
                    <span className="quiz-choice-bubble" aria-hidden="true">
                      {row.bubble}
                    </span>
                    <span className="quiz-choice-text">{row.text}</span>
                    {row.label && (
                      <span className="quiz-choice-label">{row.label}</span>
                    )}
                  </li>
                ))}
              </ul>
              {question.explanation && (
                <div className="quiz-review-explanation">
                  <h3>Explanation</h3>
                  <p>{question.explanation}</p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <button type="button" className="quiz-button" onClick={onBack}>
        {backLabel}
      </button>
    </div>
  );
}

export default QuizReview;
