import "../../styles/quiz/quiz-review.css";
import type { QuizAttemptRequest } from "../../scripts/QuizApi";

interface Props {
  questions: QuizAttemptRequest["ai_generated_quiz"];
  onBack: () => void;
}

/** Every question of a finished quiz, with the user's answer and the correct one. */
function QuizReview({ questions, onBack }: Props) {
  return (
    <div className="quiz-review">
      <h1 className="quiz-review-title">Review your answers</h1>
      <ol className="quiz-review-list">
        {questions.map((question, questionIndex) => {
          const isCorrect = question.chosen_answer === question.answer_index;
          const result = isCorrect
            ? "\u2713 Correct"
            : question.chosen_answer === undefined
              ? "\u2717 Not answered"
              : "\u2717 Wrong";
          return (
            <li className="quiz-review-item" key={questionIndex}>
              <div className="quiz-review-header">
                <span>Question {questionIndex + 1}</span>
                <span
                  className={`quiz-review-result ${isCorrect ? "right" : "wrong"}`}
                >
                  {result}
                </span>
              </div>
              <h2 className="quiz-review-question">{question.question}</h2>
              <ul className="quiz-review-choices">
                {question.choices.map((choice, index) => {
                  const isAnswer = index === question.answer_index;
                  const isChosen = index === question.chosen_answer;
                  const state = isAnswer ? "right" : isChosen ? "wrong" : "";
                  const label = isChosen
                    ? "Your answer"
                    : isAnswer
                      ? "Correct answer"
                      : null;
                  return (
                    <li className={`quiz-review-choice ${state}`} key={index}>
                      <span>{choice}</span>
                      {label && (
                        <span className="quiz-review-label">{label}</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>
      <button className="quiz-review-back" onClick={onBack}>
        Back to results
      </button>
    </div>
  );
}

export default QuizReview;
