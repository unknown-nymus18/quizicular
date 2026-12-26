import "../../styles/homepage/HowItWorks.css";

const STEPS = [
  {
    title: "Pick a topic or upload a file",
    text: "Type anything you're studying, or upload your notes as a .txt, .pdf or .docx file.",
  },
  {
    title: "Choose how hard to make it",
    text: "Easy, medium or hard, with 5 to 20 questions. Add a time limit if you want the pressure.",
  },
  {
    title: "Answer, then review",
    text: "See your score as soon as you finish, then go back over the questions you missed.",
  },
];

function HowItWorks() {
  return (
    <section className="how" aria-labelledby="how-title">
      <div className="how-inner">
        <h2 id="how-title">How it works</h2>
        <ol className="how-steps">
          {STEPS.map((step, i) => (
            <li key={step.title}>
              <span className="how-number" aria-hidden="true">
                {i + 1}
              </span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default HowItWorks;
