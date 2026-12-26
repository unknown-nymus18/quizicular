import "../../styles/quiz/quiz-progress.css";

interface Props {
  /** Questions answered so far. */
  answered: number;
  /** The question on screen, starting at 1. */
  questionNumber: number;
  total: number;
}

/** The logo, drawn as you go: the last answer brings the dot home to make the Q. */
function QuizProgress({ answered, questionNumber, total }: Props) {
  const done = answered / total;
  return (
    <div className="quiz-progress">
      <svg viewBox="0 0 524 524" width="72" height="72" aria-hidden="true">
        <circle className="quiz-progress-track" cx="262" cy="262" r="118" />
        <circle
          className="quiz-progress-done"
          cx="262"
          cy="262"
          r="118"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - done}
        />
        <circle
          className="quiz-progress-dot"
          cx="411"
          cy="413"
          r="47"
          style={{ transform: `rotate(${done * 360}deg)` }}
        />
      </svg>
      <p>
        Question {questionNumber} of {total}
      </p>
    </div>
  );
}

export default QuizProgress;
