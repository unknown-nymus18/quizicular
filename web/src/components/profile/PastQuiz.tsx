import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import QuizApi, { type QuizAttemptDetail } from "../../scripts/QuizApi";
import "../../styles/quiz/quiz.css";
import NavBar from "../NavBar";
import QuizReview from "../quiz/QuizReview";
import LoadingIcon from "../ui/LoadingIcon";

/** A quiz the user took before, opened from their profile. */
function PastQuiz() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<QuizAttemptDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setQuiz(null);
    setFailed(false);
    window.scrollTo(0, 0);
    QuizApi.getUserQuiz(Number(id))
      .then((response) => {
        if (!cancelled) setQuiz(response);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (failed) {
    return (
      <div className="quiz-page">
        <NavBar />
        <div className="quiz-end">
          <div>
            <h1>This quiz didn't open</h1>
            <p>
              {user
                ? "It may not be one of your quizzes. If it is, check your internet connection and try again."
                : "Log in to see the quizzes you've taken."}
            </p>
            <div className="quiz-actions">
              <Link className="quiz-button" to={user ? "/profile" : "/login"}>
                {user ? "Back to profile" : "Log in"}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="quiz-page quiz-loading">
        <LoadingIcon size={140} label="Opening your quiz" />
      </div>
    );
  }

  const date = new Date(quiz.completed_at).toLocaleDateString(undefined, {
    dateStyle: "long",
  });
  return (
    <div className="quiz-page">
      <NavBar />
      <QuizReview
        title={quiz.topic}
        details={`Taken on ${date}, ${quiz.difficulty} difficulty`}
        questions={quiz.quiz_data}
        backLabel="Back to profile"
        onBack={() => navigate("/profile")}
      />
    </div>
  );
}

export default PastQuiz;
