import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function ResultScreen() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { name } = useParams();

  if (!state) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-bold">
        No results found
      </div>
    );
  }

  const { score, total, mode, answers = [], timeOver } = state;

  const percentage = Math.round((score / total) * 100);
  const incorrect = total - score;

  const getMessage = () => {
    if (percentage >= 80) return "Excellent Performance! 🎉";
    if (percentage >= 60) return "Good Job! Keep Improving 💪";
    return "Keep Practicing — You Can Do It! 📚";
  };

  const getColor = () => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const handleRetry = () => {
    // Retry with same mode
    navigate(`/quiz/${name}?mode=${mode}`);
  };

  return (
    <div className="flex min-h-screen flex-col items-center px-4 py-6">
      {/* Title */}
      <h1 className="text-3xl font-bold text-[#0e141b] dark:text-slate-100 mb-2 text-center">
        {name} Result
      </h1>

      {mode === "exam" && timeOver && (
        <p className="text-sm text-red-600 mb-2">Time over ⏱</p>
      )}

      {/* Message */}
      <p className={`text-lg font-semibold mb-4 text-center ${getColor()}`}>
        {getMessage()}
      </p>

      {/* Score Box */}
      <div className="w-full max-w-[340px] bg-white dark:bg-slate-800 rounded-2xl shadow-md p-6 text-center mb-6">
        <p className="text-5xl font-bold text-primary mb-2">{percentage}%</p>
        <p className="text-slate-600 dark:text-slate-300 text-base">
          {score} Correct • {incorrect} Wrong
        </p>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
          Total Questions: {total}
        </p>
      </div>

      {/* Exam mode: detailed review */}
      {mode === "exam" && answers.length > 0 && (
        <div className="w-full max-w-[480px] mb-6">
          <h2 className="text-lg font-bold text-[#0e141b] mb-3">
            Answer Review
          </h2>
          <div className="space-y-3 max-h-[320px] overflow-y-auto pr-1">
            {answers.map((item, idx) => {
              const isCorrect = item.selected === item.correct;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-slate-800 rounded-xl shadow-sm p-4 border border-slate-200 dark:border-slate-700"
                >
                  <p className="text-sm font-semibold mb-2">
                    Q{idx + 1}. {item.question}
                  </p>
                  <p
                    className={`text-sm mb-1 ${
                      isCorrect
                        ? "text-green-600"
                        : item.selected === null
                        ? "text-slate-600"
                        : "text-red-600"
                    }`}
                  >
                    Your answer:{" "}
                    {item.selected === null ? (
                      <span className="italic">(Skipped)</span>
                    ) : (
                      item.selected
                    )}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-300">
                    Correct answer: <span className="font-semibold">{item.correct}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="w-full max-w-[340px] flex flex-col gap-3 mt-auto mb-4">
        <button
          onClick={handleRetry}
          className="w-full h-12 rounded-full bg-primary text-white font-bold shadow-md"
        >
          Retry in {mode === "exam" ? "Exam" : "Learn"} Mode
        </button>
        <button
          onClick={() => navigate("/")}
          className="w-full h-12 rounded-full bg-slate-300 text-slate-700 font-bold"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
}