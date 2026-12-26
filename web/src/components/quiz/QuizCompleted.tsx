import { useNavigate } from "react-router-dom";
import successAnimation from "../../assets/animations/Success.json";
import CustomButton from "../ui/CustomButton";
import LottieAnimation from "../ui/LottieAnimation";
import QuizReview from "./QuizReview";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import QuizApi, { type QuizAttemptRequest } from "../../scripts/QuizApi";

interface Props {
  totalNumber: number;
  correct: number;
  /** The timer ran out and submitted the quiz. */
  timedOut: boolean;
  attempt: QuizAttemptRequest;
}

function QuizCompleted({ totalNumber, correct, timedOut, attempt }: Props) {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [score, setScore] = useState<number | null>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  // StrictMode runs effects twice in development; only store the quiz once.
  const submitted = useRef(false);

  useEffect(() => {
    if (submitted.current) return;
    submitted.current = true;

    QuizApi.addQuizAttempt(attempt)
      .then((response) => {
        setScore(response.quiz_attempt.score);
        // Score and quiz count changed: update the stored user.
        refreshUser();
      })
      .catch((error) => {
        console.error("Error saving quiz:", error);
        setSaveFailed(true);
      });
  }, []);

  function getScoreMessage() {
    if (score !== null) return `You earned ${score} / 10 points`;
    if (!saveFailed) return "Saving your score...";
    return user
      ? "Your score could not be saved."
      : "Log in before taking a quiz to save your score.";
  }

  if (reviewing) {
    return (
      <QuizReview
        questions={attempt.ai_generated_quiz}
        onBack={() => setReviewing(false)}
      />
    );
  }

  return (
    <div className="quiz-completed">
      <div className="quiz-completed-hero">
        <LottieAnimation
          animationData={successAnimation}
          loop={false}
          playOnClick={true}
        ></LottieAnimation>
      </div>
      <h1 className="quiz-completed-title">
        {timedOut ? "Time's up!" : "Quiz completed"}
      </h1>
      <p className="quiz-completed-score">
        Correct answers: {correct} / {totalNumber}
      </p>
      <p className="quiz-completed-caption" role="status">
        {getScoreMessage()}
      </p>
      <p className="quiz-completed-caption">
        Review your answers and try again to improve your score.
      </p>
      <div className="quiz-completed-actions">
        <button onClick={() => setReviewing(true)}>Review answers</button>
        <button
          onClick={() => {
            navigate("/");
          }}
        >
          Go Home
        </button>
      </div>
    </div>
  );
}

export default QuizCompleted;
