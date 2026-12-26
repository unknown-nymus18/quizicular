import NavBar from "./components/NavBar";
import MainSection from "./components/homepage/MainSection";
import Hero from "./components/homepage/Hero";
import "./App.css";
import FeaturesSection from "./components/homepage/FeaturesSection";
import Footer from "./components/Footer";
import CreateAccSection from "./components/homepage/CreateAccSection";

// The logged-in user now comes from AuthContext (src/context/AuthContext.tsx),
// which checks /is_authenticated/ once when the app loads.
function App() {
  // Intro animation (disabled). To re-enable, import useState, LottieAnimation
  // and Quizicular, and add: const [animationComplete, setAnimationComplete] = useState(false);
  // return animationComplete ? (
  //   <div className="homepage-shell">
  //     <NavBar />
  //     <MainSection>
  //       <Hero />
  //       <FeaturesSection></FeaturesSection>
  //     </MainSection>
  //     <CreateAccSection></CreateAccSection>
  //     <Footer></Footer>
  //   </div>
  // ) : (
  //   null
  //   // <LottieAnimation
  //   //   animationData={Quizicular}
  //   //   height={window.innerHeight}
  //   //   width={window.innerWidth}
  //   //   loop={false}
  //   //   onAnimationComplete={() => {
  //   //     setAnimationComplete(true);
  //   //   }}
  //   // ></LottieAnimation>
  // );
  return (
    <div className="homepage-shell">
      <NavBar />
      <MainSection>
        <Hero />
        <FeaturesSection></FeaturesSection>
      </MainSection>
      <CreateAccSection></CreateAccSection>
      <Footer></Footer>
    </div>
  );
}

export default App;
