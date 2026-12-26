import AnimatedGrid from "./AnimatedGrid";
import LottieAnimation from "./LottieAnimation";
import studentAnimation from "../../assets/animations/STUDENT.json";
import "../../styles/ui/StudentPanel.css";

/** The picture beside the login and register forms. Decorative only. */
function StudentPanel() {
  return (
    <div className="student-panel" aria-hidden="true">
      <AnimatedGrid />
      <LottieAnimation
        className="student-panel-animation"
        animationData={studentAnimation}
        width="100%"
        height="auto"
      />
    </div>
  );
}

export default StudentPanel;
