import { useState } from "react";
import "../../styles/quiz/quiz-choice.css";
import "../../styles/quiz/quiz-review.css";
import type { QuizAttemptRequest } from "../../scripts/QuizApi";

interface Props {
  questions: QuizAttemptRequest["ai_generated_quiz"];
  onBack: () => void;
}

/** Every question of a finished quiz, with the user's answer and the correct one. */
function QuizReview({ questions, onBack }: Props) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const correct = questions.filter(
    (q) => q.chosen_answer === q.answer_index,
  ).length;

  return (
    <div className="quiz-review">
      <h1>Review your answers</h1>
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
          const isCorrect = question.chosen_answer === question.answer_index;
          // Unanswered questions count as wrong, as they do in the score.
          if (onlyWrong && isCorrect) return null;
          const result = isCorrect
            ? "Correct"
            : question.chosen_answer === undefined
              ? "Not answered"
              : "Wrong";
          return (
            <li key={questionIndex}>
              <div className="quiz-review-header">
                <span>Question {questionIndex + 1}</span>
                <span className={isCorrect ? "is-right" : "is-wrong"}>
                  {isCorrect ? "\u2713" : "\u2717"} {result}
                </span>
              </div>
              <h2>{question.question}</h2>
              <ul className="quiz-choices">
                {question.choices.map((choice, index) => {
                  const isAnswer = index === question.answer_index;
                  const isChosen = index === question.chosen_answer;
                  const state = isAnswer
                    ? "is-right"
                    : isChosen
                      ? "is-wrong"
                      : "";
                  const label = isChosen
                    ? "Your answer"
                    : isAnswer
                      ? "Correct answer"
                      : null;
                  return (
                    <li className={`quiz-choice ${state}`} key={index}>
                      <span className="quiz-choice-bubble" aria-hidden="true">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="quiz-choice-text">{choice}</span>
                      {label && (
                        <span className="quiz-choice-label">{label}</span>
                      )}
                    </li>
                  );
                })}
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
        Back to results
      </button>
    </div>
  );
}

export default QuizReview;
