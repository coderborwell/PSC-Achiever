import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { questionsData } from "../data/questions";

export default function QuizScreen() {
  const { name } = useParams();
  const navigate = useNavigate();
  const { search } = useLocation();

  // mode = "learn" | "exam"
  const mode = new URLSearchParams(search).get("mode") || "learn";
  const isPractice = name === "practice";

  const questions = isPractice
    ? questionsData.find(item => item.type === "practice").data
    : questionsData.find(item => item.name === name)?.data || [];

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [locked, setLocked] = useState(false); // used only in learn mode
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState([]); // for result review
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const current = questions[index];

  // ✅ Timer: only for exam mode (example: 300s = 5 minutes total)
  const [timeLeft, setTimeLeft] = useState(mode === "exam" ? 300 : null);

  useEffect(() => {
    window.history.pushState(null, "", window.location.href);

    const handleBack = () => {
      setShowExitConfirm(true);
    };

    window.addEventListener("popstate", handleBack);

    return () => {
      window.removeEventListener("popstate", handleBack);
    };
  }, []);

  useEffect(() => {
    if (mode !== "exam") return;
    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      // time over → finish with current score & answers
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

    const id = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);

    return () => clearTimeout(id);
  }, [timeLeft, mode, score, answers, name, navigate, questions.length]);

  if (!current) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold">
        No questions available
      </div>
    );
  }

  // ✅ LEARN MODE: select with feedback + lock
  const handleSelectLearn = (option) => {
    if (locked) return;
    setSelected(option);
    setLocked(true);
  };
  // const handleSelectLearn = (option) => {
  //   if (locked) return;
  //   setSelected(option);
  //   setLocked(true);

  //   const isCorrect = option === current.answer;
  //   if (isCorrect) {
  //     setScore((prev) => prev + 1);
  //   }
  // };

  // ✅ EXAM MODE: select without feedback
  const handleSelectExam = (option) => {
    setSelected(option); // no correctness check yet
  };

  // Shared helper to move to next question or result for LEARN
  const goNextLearn = () => {
    const isCorrect = selected === current.answer;
    const newScore = isCorrect ? score + 1 : score;

    const newAnswers = [
      ...answers,
      {
        question: current.question,
        selected,
        correct: current.answer,
      },
    ];

    const nextIndex = index + 1;

    if (nextIndex < questions.length) {
      setScore(newScore);
      setAnswers(newAnswers);
      setIndex(nextIndex);
      setSelected(null);
      setLocked(false);
    } else {
      navigate(`/result/${name}`, {
        state: {
          score: newScore,
          total: questions.length,
          mode: "learn",
          answers: newAnswers,
        },
      });
    }
  };

  // Shared helper to move to next question or result for EXAM
  const submitExamStep = (forceSkip = false) => {
    const userAnswer = forceSkip ? null : selected;
    const isCorrect = userAnswer === current.answer;
    const newScore = isCorrect ? score + 1 : score;

    const newAnswers = [
      ...answers,
      {
        question: current.question,
        selected: userAnswer,
        correct: current.answer,
      },
    ];

    const nextIndex = index + 1;

    if (nextIndex < questions.length) {
      setScore(newScore);
      setAnswers(newAnswers);
      setIndex(nextIndex);
      setSelected(null);
    } else {
      // Finished exam
      navigate(`/result/${name}`, {
        state: {
          score: newScore,
          total: questions.length,
          mode: "exam",
          answers: newAnswers,
          timeOver: false,
        },
      });
    }
  };

  const handleNext = () => {
    if (mode === "exam") {
      // Next acts as "answer and move on" (even if no answer → counts as wrong)
      submitExamStep(false);
    } else {
      // learn mode
      goNextLearn();
    }
  };

  const handleSkip = () => {
    // Exam mode only. Skip counts as wrong → userAnswer = null
    submitExamStep(true);
  };

  const getOptionClasses = (option) => {
    if (mode === "learn") {
      if (!locked) {
        return "bg-white border-slate-200 text-[#0e141b]";
      }

      // selected option
      if (selected === option) {
        return option === current.answer
          ? "bg-green-500 text-white border-green-600"
          : "bg-red-500 text-white border-red-600";
      }

      // highlight correct answer if user was wrong
      if (selected !== current.answer && option === current.answer) {
        return "bg-green-500 text-white border-green-600 opacity-90";
      }

      // all others dimmed
      return "bg-white border-slate-200 text-[#0e141b] opacity-50";
    }

    // Exam mode
    if (selected === option) {
      // show that user has selected this option (but no correctness)
      return "bg-slate-200 border-slate-400 text-[#0e141b]";
    }

    return "bg-white border-slate-200 text-[#0e141b]";
  };

  const isLearn = mode === "learn";
  const isExam = mode === "exam";

  // format timer mm:ss
  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  return (
    <div className="flex min-h-screen flex-col px-4 py-6">
      {/* Mode + Timer */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-slate-600">
          {isLearn ? "Learn Mode" : "Exam Mode"}
        </span>
        {isExam && timeLeft !== null && (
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
            disabled={isLearn && locked}
            onClick={() =>
              isExam ? handleSelectExam(option) : handleSelectLearn(option)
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
        {isExam && (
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
          className={`w-full max-w-[220px] h-12 rounded-full text-lg font-bold
          ${
          selected === null
            ? "bg-slate-300 text-slate-500 cursor-not-allowed"
            : "bg-primary text-white"
            }`}
        >
          {index + 1 === questions.length ? "Finish" : "Next"}
        </button>
      </div>

      {showExitConfirm && (
  <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
    <div className="bg-white rounded-2xl p-6 w-[80%] max-w-[300px] text-center shadow-lg">
      <p className="text-lg font-semibold text-[#0e141b] mb-4">
        Exit Quiz?
      </p>
      <p className="text-slate-600 mb-6 text-sm">
        Your progress will be lost.
      </p>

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