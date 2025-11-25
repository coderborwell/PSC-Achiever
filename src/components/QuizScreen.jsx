import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase";

export default function QuizScreen() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();

  // ─────────────────────────────────────────
  // MODE: "learn" | "exam"
  // ─────────────────────────────────────────
  const mode = new URLSearchParams(search).get("mode") || "learn";

  // ─────────────────────────────────────────
  // QUIZ STATE
  // ─────────────────────────────────────────
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false);

  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]);

  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const current = questions[index];

  // ─────────────────────────────────────────
  // TIMER (only exam mode)
  // ─────────────────────────────────────────
  const [timeLeft, setTimeLeft] = useState(mode === "exam" ? 300 : null);

  // ─────────────────────────────────────────
  // FETCH QUESTIONS FROM FIRESTORE
  // ─────────────────────────────────────────
  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);

      const id = name.toLowerCase().replace(/ /g, "_");
      const ref = doc(db, "questions", id);
      const snap = await getDoc(ref);

      if (snap.exists()) {
        setQuestions(snap.data().data || []);
      } else {
        setQuestions([]);
      }

      setLoading(false);
    }

    loadQuestions();
  }, [name]);

  // ─────────────────────────────────────────
  // BACK BUTTON CONFIRM
  // ─────────────────────────────────────────
  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handleBack = () => setShowExitConfirm(true);

    window.addEventListener("popstate", handleBack);

    return () => window.removeEventListener("popstate", handleBack);
  }, []);

  // ─────────────────────────────────────────
  // TIMER COUNTDOWN
  // ─────────────────────────────────────────
  useEffect(() => {
    if (mode !== "exam" || timeLeft === null) return;

    if (timeLeft <= 0) {
      navigate(`/result/${name}`, {
        state: {
          score,
          total: questions.length,
          mode: "exam",
          answers,
          timeOver: true,
        },
      });
      return;
    }

    const t = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, mode, questions.length, score, answers, name, navigate]);

  // ─────────────────────────────────────────
  // SELECTION LOGIC
  // ─────────────────────────────────────────
  const handleSelectLearn = (option) => {
    if (locked) return;
    setSelected(option);
    setLocked(true);
  };

  const handleSelectExam = (option) => {
    setSelected(option);
  };

  // ─────────────────────────────────────────
  // NEXT (LEARN MODE)
  // ─────────────────────────────────────────
  const goNextLearn = () => {
    const correct = selected === current.answer;
    const newScore = correct ? score + 1 : score;

    const updatedAnswers = [
      ...answers,
      { question: current.question, selected, correct: current.answer },
    ];

    const next = index + 1;

    if (next < questions.length) {
      setScore(newScore);
      setAnswers(updatedAnswers);
      setIndex(next);
      setSelected(null);
      setLocked(false);
    } else {
      navigate(`/result/${name}`, {
        state: {
          score: newScore,
          total: questions.length,
          mode: "learn",
          answers: updatedAnswers,
        },
      });
    }
  };

  // ─────────────────────────────────────────
  // NEXT / SKIP (EXAM MODE)
  // ─────────────────────────────────────────
  const submitExamStep = (forceSkip = false) => {
    const userAnswer = forceSkip ? null : selected;
    const correct = userAnswer === current.answer;
    const newScore = correct ? score + 1 : score;

    const updatedAnswers = [
      ...answers,
      { question: current.question, selected: userAnswer, correct: current.answer },
    ];

    const next = index + 1;

    if (next < questions.length) {
      setScore(newScore);
      setAnswers(updatedAnswers);
      setIndex(next);
      setSelected(null);
    } else {
      navigate(`/result/${name}`, {
        state: {
          score: newScore,
          total: questions.length,
          mode: "exam",
          answers: updatedAnswers,
          timeOver: false,
        },
      });
    }
  };

  const handleNext = () => {
    if (mode === "exam") submitExamStep(false);
    else goNextLearn();
  };

  const handleSkip = () => submitExamStep(true);

  // ─────────────────────────────────────────
  // OPTION STYLING
  // ─────────────────────────────────────────
  const getOptionClasses = (option) => {
    if (mode === "learn") {
      if (!locked) return "bg-white border-slate-200 text-[#0e141b]";

      if (selected === option) {
        return option === current.answer
          ? "bg-green-500 text-white border-green-600"
          : "bg-red-500 text-white border-red-600";
      }

      if (selected !== current.answer && option === current.answer) {
        return "bg-green-500 text-white border-green-600 opacity-90";
      }

      return "bg-white border-slate-200 text-[#0e141b] opacity-50";
    }

    return selected === option
      ? "bg-slate-200 border-slate-400 text-[#0e141b]"
      : "bg-white border-slate-200 text-[#0e141b]";
  };

  const formatTime = (s) =>
    `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  // ─────────────────────────────────────────
  // LOADING STATE
  // ─────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading questions…
      </div>
    );
  }

  if (!current) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold">
        No questions available
      </div>
    );
  }

  // ─────────────────────────────────────────
  // RENDER UI
  // ─────────────────────────────────────────
  return (
    <div className="flex min-h-screen flex-col px-4 py-6">

      {/* Mode + Timer */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-600">
          {mode === "learn" ? "Learn Mode" : "Exam Mode"}
        </span>
        {mode === "exam" && (
          <span className="text-sm font-bold text-red-600">
            ⏱ {formatTime(timeLeft)}
          </span>
        )}
      </div>

      {/* Progress */}
      <div className="text-sm font-medium text-slate-600 text-center pb-4">
        Question {index + 1} of {questions.length}
      </div>

      {/* Question */}
      <div className="w-full bg-white rounded-2xl shadow-md p-6">
        <p className="text-[#0e141b] text-lg font-semibold leading-snug">
          {current.question}
        </p>
      </div>

      {/* Options */}
      <div className="mt-6 flex flex-col gap-4">
        {current.options.map((option, i) => (
          <button
            key={i}
            disabled={mode === "learn" && locked}
            onClick={() =>
              mode === "exam" ? handleSelectExam(option) : handleSelectLearn(option)
            }
            className={`w-full text-left p-4 rounded-xl border shadow-sm transition ${getOptionClasses(
              option
            )}`}
          >
            {option}
          </button>
        ))}
      </div>

      {/* Bottom Buttons */}
      <div className="mt-auto pt-8 flex gap-4 justify-center">
        {mode === "exam" && (
          <button
            onClick={handleSkip}
            className="w-full max-w-[140px] h-12 rounded-full bg-slate-200 text-slate-700 font-bold border border-slate-400"
          >
            Skip
          </button>
        )}

        <button
          onClick={handleNext}
          disabled={selected === null}
          className={`w-full max-w-[220px] h-12 rounded-full text-lg font-bold ${
            selected === null
              ? "bg-slate-300 text-slate-500 cursor-not-allowed"
              : "bg-primary text-white"
          }`}
        >
          {index + 1 === questions.length ? "Finish" : "Next"}
        </button>
      </div>

      {/* Exit Confirmation */}
      {showExitConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
          <div className="bg-white rounded-2xl p-6 w-[80%] max-w-[300px] text-center shadow-lg">
            <p className="text-lg font-semibold text-[#0e141b] mb-4">Exit Quiz?</p>
            <p className="text-slate-600 mb-6 text-sm">Your progress will be lost.</p>

            <button
              onClick={() => navigate("/", { replace: true })}
              className="w-full h-12 rounded-full bg-primary text-white font-bold mb-3"
            >
              Yes, Exit
            </button>

            <button
              onClick={() => setShowExitConfirm(false)}
              className="w-full h-12 rounded-full bg-slate-200 text-slate-700 font-bold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}