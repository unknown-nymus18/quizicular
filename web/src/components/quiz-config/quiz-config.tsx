import { FormEvent, useRef, useState } from "react";
import "../../styles/quiz-config/quiz-config.css";
import { useNavigate, useSearchParams } from "react-router-dom";
import { QUESTION_TYPES, type QuestionType } from "../../lib/questions";
import NavBar from "../NavBar";

const FILE_TYPES = /\.(txt|pdf|docx)$/i;
const DIFFICULTIES = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];
const QUESTION_COUNTS = ["5", "10", "15", "20"];

function QuizConfig() {
  // The homepage can fill in the topic or open the file upload.
  const [searchParams] = useSearchParams();
  const [fromFile, setFromFile] = useState(
    searchParams.get("source") === "file",
  );
  const [topic, setTopic] = useState(searchParams.get("topic") ?? "");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [difficulty, setDifficulty] = useState("easy");
  const [questionsNumber, setQuestionsNumber] = useState("5");
  const [types, setTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [errorMessage, setErrorMessage] = useState("");
  const topicRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const typesRef = useRef<HTMLInputElement>(null);
  const minutesRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  function changeSource(toFile: boolean) {
    setFromFile(toFile);
    setErrorMessage("");
  }

  function chooseFile(chosen?: File) {
    if (!chosen) return; // cancelled
    if (!FILE_TYPES.test(chosen.name)) {
      setErrorMessage("Only .txt, .pdf and .docx files are supported.");
      return;
    }
    setErrorMessage("");
    setFile(chosen);
  }

  function toggleType(type: QuestionType) {
    setErrorMessage("");
    setTypes(
      types.includes(type) ? types.filter((t) => t !== type) : [...types, type],
    );
  }

  function showError(message: string, field: HTMLInputElement | null) {
    setErrorMessage(message);
    field?.focus();
  }

  function createQuiz(e: FormEvent) {
    e.preventDefault();
    const minutes = minutesRef.current!;
    const seconds = secondsRef.current!;
    // A quiz from a file is named after the file.
    const quizTopic = fromFile
      ? file?.name.replace(FILE_TYPES, "")
      : topic.trim();

    if (fromFile && !file) {
      showError("Choose a file for your quiz.", fileRef.current);
    } else if (!quizTopic) {
      showError("Enter a topic for your quiz.", topicRef.current);
    } else if (types.length === 0) {
      showError("Choose at least one type of question.", typesRef.current);
    } else if (!minutes.checkValidity() || !seconds.checkValidity()) {
      showError(
        "Use whole numbers for the time limit: up to 999 minutes and 59 seconds.",
        minutes.checkValidity() ? seconds : minutes,
      );
    } else {
      // Empty boxes count as 0, and 0 in total means no timer.
      const timer = Number(minutes.value) * 60 + Number(seconds.value);
      navigate(
        `/quiz/${difficulty}/${questionsNumber}?topic=${encodeURIComponent(quizTopic)}&types=${types.join()}${timer ? `&timer=${timer}` : ""}${fromFile ? "&source=file" : ""}`,
        { state: fromFile ? { file } : undefined },
      );
    }
  }

  return (
    <div className="setup">
      <NavBar />
      <form className="setup-form" onSubmit={createQuiz} noValidate>
        <h1>Create your quiz</h1>

        <div
          className="setup-source"
          role="radiogroup"
          aria-label="Make the quiz from"
        >
          <label>
            <input
              type="radio"
              name="source"
              checked={!fromFile}
              onChange={() => changeSource(false)}
            />
            <span>Topic</span>
          </label>
          <label>
            <input
              type="radio"
              name="source"
              checked={fromFile}
              onChange={() => changeSource(true)}
            />
            <span>Upload a file</span>
          </label>
        </div>

        {fromFile ? (
          <div
            className={`setup-file ${file ? "has-file" : ""} ${dragging ? "is-dragging" : ""}`}
            onDragEnter={() => setDragging(true)}
            onDragLeave={() => setDragging(false)}
            onDrop={() => setDragging(false)}
          >
            {/* Covers the whole area, so a file can also be dropped on it */}
            <input
              ref={fileRef}
              type="file"
              accept=".txt,.pdf,.docx"
              aria-label="Choose a file"
              aria-describedby="setup-file-text"
              onChange={(e) => {
                chooseFile(e.target.files?.[0]);
                e.target.value = ""; // so the same file can be chosen again
              }}
            />
            <div id="setup-file-text">
              <p className="setup-file-name">
                {file ? file.name : "Click or drop a file here"}
              </p>
              <p className="setup-hint">
                {file
                  ? "Click to choose another file"
                  : "A .txt, .pdf or .docx file. The quiz covers its first 12,000 characters, about 2,000 words."}
              </p>
            </div>
          </div>
        ) : (
          <input
            ref={topicRef}
            className="setup-topic"
            type="text"
            aria-label="Topic"
            placeholder="What are you studying?"
            autoComplete="off"
            value={topic}
            onChange={(e) => {
              setTopic(e.target.value);
              setErrorMessage("");
            }}
          />
        )}

        <div className="setup-row">
          <h2 id="setup-difficulty">Difficulty</h2>
          <div
            className="setup-options"
            role="radiogroup"
            aria-labelledby="setup-difficulty"
          >
            {DIFFICULTIES.map(({ value, label }) => (
              <label className="setup-difficulty" key={value}>
                <input
                  type="radio"
                  name="difficulty"
                  checked={difficulty === value}
                  onChange={() => setDifficulty(value)}
                />
                <span className="setup-dot" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="setup-row">
          <h2 id="setup-questions">Questions</h2>
          <div
            className="setup-options"
            role="radiogroup"
            aria-labelledby="setup-questions"
          >
            {QUESTION_COUNTS.map((count) => (
              <label className="setup-count" key={count}>
                <input
                  type="radio"
                  name="questions"
                  checked={questionsNumber === count}
                  onChange={() => setQuestionsNumber(count)}
                />
                <span>{count}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="setup-row">
          <h2 id="setup-types">Types</h2>
          <div
            className="setup-options"
            role="group"
            aria-labelledby="setup-types"
          >
            {QUESTION_TYPES.map(({ value, label }, index) => (
              <label className="setup-difficulty" key={value}>
                <input
                  ref={index === 0 ? typesRef : undefined}
                  type="checkbox"
                  checked={types.includes(value)}
                  onChange={() => toggleType(value)}
                />
                <span className="setup-dot is-box" aria-hidden="true" />
                {label}
              </label>
            ))}
          </div>
        </div>

        <div className="setup-row">
          <h2 id="setup-time">Time limit</h2>
          <div>
            <div
              className="setup-time"
              role="group"
              aria-labelledby="setup-time"
            >
              <label>
                <input
                  ref={minutesRef}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={999}
                  step={1}
                  placeholder="0"
                />
                min
              </label>
              <label>
                <input
                  ref={secondsRef}
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={59}
                  step={1}
                  placeholder="0"
                />
                sec
              </label>
            </div>
            <p className="setup-hint">Leave empty for no limit.</p>
          </div>
        </div>

        <div className="setup-submit">
          <button type="submit">Create quiz</button>
          <p className="setup-error" role="alert">
            {errorMessage}
          </p>
        </div>
      </form>
    </div>
  );
}

export default QuizConfig;
