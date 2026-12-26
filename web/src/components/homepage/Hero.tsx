import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/homepage/hero.css";
import SampleQuestion from "./SampleQuestion";

function Hero() {
  const [topic, setTopic] = useState("");
  const navigate = useNavigate();

  // The topic is filled in on the setup page, where the other options are.
  function createQuiz(e: FormEvent) {
    e.preventDefault();
    const trimmed = topic.trim();
    navigate(
      trimmed
        ? `/quiz-config?topic=${encodeURIComponent(trimmed)}`
        : "/quiz-config",
    );
  }

  return (
    <div className="home-hero">
      <div className="home-hero-inner">
        <div className="home-hero-text">
          <h1>Turn any topic into a quiz</h1>
          <p className="home-hero-lead">
            Type what you're studying and get multiple choice questions, written
            by AI, to test yourself with.
          </p>

          <form className="home-topic" onSubmit={createQuiz}>
            <label htmlFor="home-topic-input">What are you studying?</label>
            <div className="home-topic-row">
              <input
                id="home-topic-input"
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Photosynthesis"
                autoComplete="off"
              />
              <button type="submit">Create quiz</button>
            </div>
          </form>

          <p className="home-hero-note">
            You can also <Link to="/quiz-config?source=file">upload a file</Link>
            . No account needed.
          </p>
        </div>

        <SampleQuestion />
      </div>
    </div>
  );
}

export default Hero;
