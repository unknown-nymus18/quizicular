import { FormEvent, useState } from "react";

interface Props {
  /** Missing until the question is answered. */
  chosen?: string;
  isRight: boolean;
  onAnswer: (text: string) => void;
}

/** The box to type a missing word in. */
function BlankAnswer({ chosen, isRight, onAnswer }: Props) {
  const [text, setText] = useState("");
  const isAnswered = chosen !== undefined;

  function check(e: FormEvent) {
    e.preventDefault();
    if (!isAnswered && text.trim()) onAnswer(text.trim());
  }

  const state = !isAnswered ? "" : isRight ? "is-right" : "is-wrong";
  return (
    <form className="quiz-blank" onSubmit={check}>
      <div className={`quiz-choice quiz-blank-field ${state}`}>
        <input
          type="text"
          aria-label="Missing word"
          placeholder="Type the missing word"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={100}
          autoFocus
          readOnly={isAnswered}
          value={chosen ?? text}
          onChange={(e) => setText(e.target.value)}
        />
        <span className="quiz-choice-label" role="status">
          {isAnswered && (isRight ? "Correct" : "Wrong")}
        </span>
      </div>
      {!isAnswered && (
        <button type="submit" className="quiz-button" disabled={!text.trim()}>
          Check answer
        </button>
      )}
    </form>
  );
}

export default BlankAnswer;
