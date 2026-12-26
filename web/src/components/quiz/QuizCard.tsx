import "../../styles/quiz/quiz-choice.css";
import "../../styles/quiz/quiz-card.css";

interface Props {
  question: string;
  choices: string[];
  answer: number;
  /** Missing until the question is answered. */
  chosen?: number;
  notice?: string | null;
  onChoiceSelect: (selectedIndex: number) => void;
}

function QuizCard({
  question,
  choices,
  answer,
  chosen,
  notice,
  onChoiceSelect,
}: Props) {
  const isAnswered = chosen !== undefined;
  const isRight = chosen === answer;

  function choiceClass(index: number) {
    if (!isAnswered) return "quiz-choice";
    if (index !== chosen) return "quiz-choice is-other";
    return `quiz-choice ${isRight ? "is-right" : "is-wrong"}`;
  }

  return (
    <div className="quiz-card">
      {notice && <p className="quiz-notice">{notice}</p>}
      <h1>{question}</h1>
      <ul className="quiz-choices">
        {choices.map((choice, index) => (
          <li key={index}>
            <button
              type="button"
              className={choiceClass(index)}
              aria-disabled={isAnswered}
              onClick={() => {
                if (!isAnswered) onChoiceSelect(index);
              }}
            >
              <span className="quiz-choice-bubble" aria-hidden="true">
                {String.fromCharCode(65 + index)}
              </span>
              <span className="quiz-choice-text">{choice}</span>
              {index === chosen && (
                <span className="quiz-choice-label" role="status">
                  {isRight ? "Correct" : "Wrong"}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default QuizCard;
