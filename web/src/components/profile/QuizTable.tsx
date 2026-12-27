import { Link } from "react-router-dom";
import LoadingIcon from "../ui/LoadingIcon";

interface Props {
  quizzes?: any[] | null;
  isLoading?: boolean;
}

function QuizTable({ quizzes, isLoading = false }: Props) {
  const formatCompletedAt = (completedAt: any) => {
    const date =
      completedAt instanceof Date ? completedAt : new Date(completedAt);
    return Number.isNaN(date.getTime()) ? "-" : date.toLocaleDateString();
  };

  const rows = quizzes ?? [];

  return (
    <div className="quiz-table-card">
      <div className="quiz-table-title">Your quizzes</div>
      <div className="quiz-table-scroll">
        <table className="quiz-table">
          <thead>
            <tr>
              <th>Topic</th>
              <th>Difficulty</th>
              <th>Date Completed</th>
              <th className="quiz-table-score">Score</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td className="quiz-table-empty" colSpan={4}>
                  <LoadingIcon size={80} label="Loading your quizzes" />
                </td>
              </tr>
            ) : rows.length === 0 ? (
              <tr>
                <td className="quiz-table-empty" colSpan={4}>
                  No quizzes yet.
                </td>
              </tr>
            ) : (
              rows.map((quiz, index) => (
                <tr key={quiz.id ?? index}>
                  <td>
                    {/* Covers the whole row, so it can be clicked anywhere */}
                    <Link className="quiz-table-link" to={`/quizzes/${quiz.id}`}>
                      {quiz?.topic || "Untitled quiz"}
                    </Link>
                  </td>
                  <td>{quiz?.difficulty ?? "-"}</td>
                  <td>{formatCompletedAt(quiz?.completed_at)}</td>
                  <td className="quiz-table-score">
                    {typeof quiz?.score === "number"
                      ? `${quiz.score} / 10`
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default QuizTable;
