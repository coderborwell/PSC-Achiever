import { useNavigate } from "react-router-dom";

export default function PracticeModeScreen() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold text-[#0e141b] mb-8">
        Select Practice Mode
      </h1>

      {/* Learn Mode */}
      <button
        onClick={() => navigate("/quiz/practice?mode=learn")}
        className="w-full max-w-[300px] h-14 rounded-full bg-primary text-white font-bold mb-4 shadow-md"
      >
        Learn Mode
      </button>
      <p className="text-slate-600 text-sm mb-8 max-w-[280px]">
        Learn with instant feedback and answer highlights. No timer and no skipping.
      </p>

      {/* Exam Mode */}
      <button
        onClick={() => navigate("/quiz/practice?mode=exam")}
        className="w-full max-w-[300px] h-14 rounded-full bg-[#111821] text-white font-bold shadow-md"
      >
        Exam Mode
      </button>
      <p className="text-slate-600 text-sm mt-4 max-w-[280px]">
        Simulates a real exam with a timer. Skipping counts as wrong. No answer highlights until the end.
      </p>
    </div>
  );
}