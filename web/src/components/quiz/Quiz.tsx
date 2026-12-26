import {
  Link,
  useLocation,
  useParams,
  useSearchParams,
} from "react-router-dom";
import LoadingIcon from "../ui/LoadingIcon";
import "../../styles/quiz/quiz.css";
import { useEffect, useRef, useState } from "react";
import QuizApi from "../../scripts/QuizApi";
import NavBar from "../NavBar";
import QuizCard from "./QuizCard";
import QuizCompleted from "./QuizCompleted";
import QuizProgress from "./QuizProgress";
import QuizTimer from "./QuizTimer";

interface QuestionData {
  question: string;
  choices: string[];
  answer_index: number;
  chosen_answer?: number;
  explanation?: string;
}
interface QuizData {
  status: string;
  difficulty: string;
  ai_generated_quiz: QuestionData[];
  topic: string;
  success: string;
  /** Something to tell the user, e.g. that only part of their file was used. */
  notice?: string | null;
}
function Quiz() {
  const { difficulty, questionsNumber } = useParams();
  const [searchParams] = useSearchParams();
  const topic = searchParams.get("topic");
  // Set when the quiz comes from an uploaded file instead of the topic.
  const file: File | undefined = useLocation().state?.file;
  const isFromFile = searchParams.get("source") === "file";
  // Optional time limit for the whole quiz, in seconds. No timer when missing.
  const timerSeconds = Number.parseInt(searchParams.get("timer") ?? "");

  const [quizData, setQuizData] = useState<QuizData | null>();
  const [userAnswers, setUserAnswers] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  // StrictMode runs effects twice in development; only generate one quiz.
  const requested = useRef(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (requested.current) return;
    requested.current = true;

    async function fetchQuiz() {
      try {
        if (isFromFile && !file) {
          throw new Error("Please choose your file again.");
        }
        setLoading(true);
        const response = await QuizApi.getQuiz(
          topic!,
          difficulty!,
          Number.parseInt(questionsNumber!),
          file,
        );
        setQuizData(response);
        // Initialize user answers array
        setUserAnswers(new Array(response.ai_generated_quiz.length).fill(-1));
      } catch (error: any) {
        console.error("Error fetching quiz:", error);
        setErrorMessage(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchQuiz();
  }, []);

  // Callback to receive data from QuizCard
  function onChoiceSelect(selectedChoiceIndex: number) {
    if (!quizData || !quizData.ai_generated_quiz[currentIndex]) return;
    // Update user answers
    setUserAnswers((prev) => {
      const newAnswers = [...prev];
      newAnswers[currentIndex] = selectedChoiceIndex;
      return newAnswers;
    });

    // Save chosen_answer index in quizData
    setQuizData((prevData) => {
      if (!prevData) return prevData;

      const updatedQuiz = [...prevData.ai_generated_quiz];
      updatedQuiz[currentIndex] = {
        ...updatedQuiz[currentIndex],
        chosen_answer: selectedChoiceIndex,
      };

      const updatedData = {
        ...prevData,
        ai_generated_quiz: updatedQuiz,
      };

      return updatedData;
    });

    const isLastQuestion = currentIndex === quizItems.length - 1;

    setTimeout(() => {
      if (isLastQuestion) {
        setQuizCompleted(true);
        return;
      }
      setCurrentIndex((c) => c + 1);
    }, 2000);
  }

  // Submit whatever has been answered so far; the rest count as wrong.
  function onTimeUp() {
    setTimedOut(true);
    setQuizCompleted(true);
  }

  const quizItems = quizData?.ai_generated_quiz ?? [];
  const currentQuestion = quizItems[currentIndex];
  const totalQuestions = quizItems.length;
  const correctCount = quizData
    ? quizItems.filter((q) => q.chosen_answer === q.answer_index).length
    : 0;

  if (errorMessage || (!loading && !quizCompleted && !currentQuestion)) {
    return (
      <div className="quiz-page">
        <NavBar />
        <div className="quiz-end">
          <div>
            <h1>Your quiz wasn't created</h1>
            <p>
              {errorMessage ||
                "No questions came back. Wait a minute, then try again."}
            </p>
            <div className="quiz-actions">
              <Link className="quiz-button" to="/quiz-config">
                Create another quiz
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !quizData) {
    return (
      <div className="quiz-page quiz-loading">
        <LoadingIcon size={200} label="Creating your quiz" />
        <p aria-hidden="true">Creating your quiz</p>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="quiz-page">
        <NavBar />
        <QuizCompleted
          totalNumber={totalQuestions}
          correct={correctCount}
          timedOut={timedOut}
          attempt={{
            topic: quizData.topic,
            difficulty: quizData.difficulty,
            ai_generated_quiz: quizItems,
          }}
        />
      </div>
    );
  }

  const isAnswered = currentQuestion.chosen_answer !== undefined;
  return (
    <div className="quiz-page">
      <div className="quiz-play-top">
        <QuizProgress
          answered={currentIndex + (isAnswered ? 1 : 0)}
          questionNumber={currentIndex + 1}
          total={totalQuestions}
        />
        {timerSeconds > 0 && (
          <QuizTimer seconds={timerSeconds} onTimeUp={onTimeUp} />
        )}
      </div>
      <div className="quiz-play">
        <QuizCard
          notice={currentIndex === 0 ? quizData.notice : null}
          choices={currentQuestion.choices}
          question={currentQuestion.question}
          answer={currentQuestion.answer_index}
          chosen={currentQuestion.chosen_answer}
          onChoiceSelect={onChoiceSelect}
        />
      </div>
    </div>
  );
}

export default Quiz;
