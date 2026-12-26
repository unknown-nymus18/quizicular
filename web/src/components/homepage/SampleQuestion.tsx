import { useEffect, useRef, useState } from "react";
import "../../styles/homepage/SampleQuestion.css";

const QUESTIONS = [
  {
    question: "Which planet has the most known moons?",
    choices: ["Jupiter", "Saturn", "Uranus", "Neptune"],
    answer: 1,
    fact: "Saturn has more known moons than all the other planets combined.",
  },
  {
    question: "Which part of a cell makes most of its energy?",
    choices: ["Nucleus", "Ribosome", "Cell wall", "Mitochondrion"],
    answer: 3,
    fact: "Mitochondria turn food into ATP, the fuel that cells run on.",
  },
  {
    question: "Who wrote Things Fall Apart?",
    choices: ["Chinua Achebe", "Wole Soyinka", "Ama Ata Aidoo", "Ben Okri"],
    answer: 0,
    fact: "Chinua Achebe published it in 1958.",
  },
];

/** Frames that take the dot once round the ring, then into the chosen bubble. */
function flightFrames(ring: DOMRect, dot: DOMRect, bubble: DOMRect) {
  const middle = (r: DOMRect) => ({
    x: r.left + r.width / 2,
    y: r.top + r.height / 2,
  });
  const centre = middle(ring);
  const start = middle(dot);
  const end = middle(bubble);

  const radius = Math.hypot(start.x - centre.x, start.y - centre.y);
  const startAngle = Math.atan2(start.y - centre.y, start.x - centre.x);
  let endAngle = Math.atan2(end.y - centre.y, end.x - centre.x);
  while (endAngle < startAngle + Math.PI) endAngle += 2 * Math.PI;

  const steps = 40;
  const orbitShare = 0.8; // the rest of the time is spent landing
  const frames: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const eased = t * t * (3 - 2 * t);
    const angle = startAngle + (endAngle - startAngle) * eased;
    const x = centre.x + radius * Math.cos(angle) - start.x;
    const y = centre.y + radius * Math.sin(angle) - start.y;
    frames.push({
      offset: t * orbitShare,
      transform: `translate(${x}px, ${y}px)`,
    });
  }
  frames.push({
    offset: 1,
    transform: `translate(${end.x - start.x}px, ${end.y - start.y}px) scale(${
      bubble.width / dot.width
    })`,
  });
  return frames;
}

/** A real question to try, set inside the logo. The dot marks your answer. */
function SampleQuestion() {
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [landed, setLanded] = useState(false);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const flight = useRef<Animation | null>(null);

  const { question, choices, answer, fact } = QUESTIONS[index];
  const isRight = chosen === answer;

  useEffect(() => () => flight.current?.cancel(), []);

  function choose(choice: number, button: HTMLButtonElement) {
    if (chosen !== null) return;
    setChosen(choice);

    const bubble = button.querySelector(".sample-bubble");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion || !ringRef.current || !dotRef.current || !bubble) {
      setLanded(true);
      return;
    }

    flight.current = dotRef.current.animate(
      flightFrames(
        ringRef.current.getBoundingClientRect(),
        dotRef.current.getBoundingClientRect(),
        bubble.getBoundingClientRect(),
      ),
      { duration: 1100, fill: "forwards" },
    );
    flight.current.onfinish = () => setLanded(true);
  }

  function nextQuestion() {
    flight.current?.cancel();
    setChosen(null);
    setLanded(false);
    setIndex((i) => (i + 1) % QUESTIONS.length);
  }

  function choiceClass(choice: number) {
    if (!landed) return "sample-choice";
    if (choice === answer) return "sample-choice is-answer";
    return choice === chosen ? "sample-choice is-wrong" : "sample-choice is-other";
  }

  return (
    <section className="sample" aria-label="Try a question">
      <div className="sample-ring" ref={ringRef}>
        <div className="sample-content">
          <h2 className="sample-question">{question}</h2>
          <ul className="sample-choices">
            {choices.map((choice, i) => (
              <li key={choice}>
                <button
                  type="button"
                  className={choiceClass(i)}
                  aria-pressed={chosen === i}
                  aria-disabled={chosen !== null}
                  onClick={(e) => choose(i, e.currentTarget)}
                >
                  <span
                    className={
                      landed && chosen === i
                        ? "sample-bubble is-filled"
                        : "sample-bubble"
                    }
                    aria-hidden="true"
                  >
                    {"ABCD"[i]}
                  </span>
                  <span className="sample-choice-text">{choice}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <span
          className={landed ? "sample-dot is-landed" : "sample-dot"}
          ref={dotRef}
          aria-hidden="true"
        />
      </div>

      <div className="sample-result">
        <p aria-live="polite">
          {landed
            ? `${isRight ? "Correct." : `The answer is ${choices[answer]}.`} ${fact}`
            : "Pick an answer to try it out."}
        </p>
        {landed && (
          <button type="button" className="sample-next" onClick={nextQuestion}>
            Try another question
          </button>
        )}
      </div>
    </section>
  );
}

export default SampleQuestion;
