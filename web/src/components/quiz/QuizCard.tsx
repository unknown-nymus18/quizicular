import "../../styles/quiz/quiz-choice.css";
import "../../styles/quiz/quiz-card.css";
import {
  choiceLetter,
  isCorrect,
  spokenQuestion,
  type Answer,
  type ChoiceQuestion,
  type QuizQuestion,
} from "../../lib/questions";
import BlankAnswer from "./BlankAnswer";

interface Props {
  question: QuizQuestion;
  notice?: string | null;
  onAnswer: (answer: Answer) => void;
}

function QuizCard({ question, notice, onAnswer }: Props) {
  return (
    <div className="quiz-card">
      {notice && <p className="quiz-notice">{notice}</p>}
      {question.type === "fill_blank" ? (
        <>
          <h1 aria-label={spokenQuestion(question)}>{question.question}</h1>
          {/* The key empties the box for the next question */}
          <BlankAnswer
            key={question.question}
            chosen={question.chosen_text}
            isRight={isCorrect(question)}
            onAnswer={(text) => onAnswer({ chosen_text: text })}
          />
        </>
      ) : (
        <>
          <h1>{question.question}</h1>
          <Choices question={question} onAnswer={onAnswer} />
        </>
      )}
    </div>
  );
}

interface ChoicesProps {
  question: ChoiceQuestion;
  onAnswer: (answer: Answer) => void;
}

function Choices({ question, onAnswer }: ChoicesProps) {
  const chosen = question.chosen_answer;
  const isAnswered = chosen !== undefined;
  const isRight = isCorrect(question);

  function choiceClass(index: number) {
    if (!isAnswered) return "quiz-choice";
    if (index !== chosen) return "quiz-choice is-other";
    return `quiz-choice ${isRight ? "is-right" : "is-wrong"}`;
  }

  return (
    <ul className="quiz-choices">
      {question.choices.map((choice, index) => (
        <li key={index}>
          <button
            type="button"
            className={choiceClass(index)}
            aria-disabled={isAnswered}
            onClick={() => {
              if (!isAnswered) onAnswer({ chosen_answer: index });
            }}
          >
            <span className="quiz-choice-bubble" aria-hidden="true">
              {choiceLetter(question, index)}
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
  );
}

export default QuizCard;
