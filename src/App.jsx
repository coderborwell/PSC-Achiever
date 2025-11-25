import { Routes, Route } from "react-router-dom";
import HomeScreen from "./components/HomeScreen.jsx";
import SubjectScreen from "./components/SubjectScreen.jsx";
import QuizScreen from "./components/QuizScreen.jsx";
import ResultScreen from "./components/ResultScreen.jsx";
import PracticeModeScreen from "./components/PracticeModeScreen";
import { useEffect } from "react";

// for uploading questions to Firestore
// import { uploadQuestionsToFirestore } from "./uploadQuestions.js";

export default function App() {

  // for uploading questions to Firestore
  // useEffect(() => {
  //   uploadQuestionsToFirestore();
  // }, []);

  // return <HomeScreen />;
    return (
    <Routes>
      <Route path="/" element={<HomeScreen />} />
      <Route path="/subject/:name" element={<SubjectScreen />} />
      <Route path="/quiz/:name" element={<QuizScreen />} />
      <Route path="/result/:name" element={<ResultScreen />} />
      <Route path="/practice" element={<PracticeModeScreen />} />
    </Routes>
  );
}