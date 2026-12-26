import { useEffect, useState } from "react";
import "../../styles/quiz/quiz-timer.css";

interface Props {
  seconds: number;
  onTimeUp: () => void;
}

/** Counts down from `seconds`, starting when it first appears. */
function QuizTimer({ seconds, onTimeUp }: Props) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    // Compare with the clock: browsers slow intervals down in background tabs.
    const deadline = Date.now() + seconds * 1000;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        clearInterval(interval);
        onTimeUp();
      }
    }, 250);
    return () => clearInterval(interval);
  }, [seconds]);

  const minutes = Math.floor(remaining / 60);
  const secs = String(remaining % 60).padStart(2, "0");

  return (
    <div
      className={`quiz-timer ${remaining <= 10 ? "low" : ""}`}
      role="timer"
      aria-label="Time left"
    >
      {minutes}:{secs}
    </div>
  );
}

export default QuizTimer;
