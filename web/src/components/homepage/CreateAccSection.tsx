import { Link } from "react-router-dom";
import "../../styles/homepage/CreateAccSection.css";
import { useAuth } from "../../context/AuthContext";

/** Asks guests to sign up; shows people who are logged in their streak. */
function CreateAccSection() {
  const { user } = useAuth();
  const streak = user?.profile?.streak ?? 0;

  return (
    <section className="join">
      <div className="join-inner">
        {user?.is_authenticated ? (
          <>
            <div>
              <h2>
                {streak > 0
                  ? `You're on a ${streak}-day streak`
                  : "Start a streak today"}
              </h2>
              <p>
                {streak > 0
                  ? "Take a quiz today to keep it going."
                  : "Take a quiz today, then come back tomorrow."}
              </p>
            </div>
            <Link className="join-button" to="/quiz-config">
              Create quiz
            </Link>
          </>
        ) : (
          <>
            <div>
              <h2>Keep every score</h2>
              <p>
                With an account you can save your results, build a daily streak
                and climb the leaderboard.
              </p>
            </div>
            <Link className="join-button" to="/register">
              Create account
            </Link>
          </>
        )}
      </div>
    </section>
  );
}

export default CreateAccSection;
