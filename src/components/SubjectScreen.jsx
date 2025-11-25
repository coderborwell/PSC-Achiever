import { useParams, useNavigate } from "react-router-dom";

export default function SubjectScreen() {
  const { name } = useParams();
  const navigate = useNavigate();

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">

      {/* Header */}
      <div className="pt-8 pb-3 px-4">
        <h1 className="text-[#0e141b] dark:text-slate-100 tracking-light text-[28px] font-bold leading-tight text-center">
          {name}
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-normal text-center pt-1">
          Subject Overview
        </p>
      </div>

      {/* Placeholder illustration (same card style) */}
      <div className="flex w-full items-center justify-center px-4 pt-4 pb-5">
        <div className="w-full max-w-[260px] aspect-square rounded-2xl bg-white dark:bg-slate-800 shadow-md p-4">
          <div
            className="h-full w-full bg-center bg-no-repeat bg-contain"
            style={{
              backgroundImage:
                'url("https://cdn-icons-png.flaticon.com/512/3135/3135755.png")',
            }}
          ></div>
        </div>
      </div>

      {/* Start Quiz Button */}
      <div className="flex px-4 py-4 justify-center">
        <button
          onClick={() => navigate(`/quiz/${name}`)}
          className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-5 flex-1 bg-gradient-to-b from-primary to-primary-dark text-slate-50 text-lg font-bold leading-normal tracking-[0.015em] shadow-lg shadow-primary/30 transform hover:-translate-y-1 transition-transform duration-200"
        >
          <span className="truncate">Start Quiz</span>
        </button>
      </div>

      {/* Section */}
      <div className="flex-grow flex flex-col mt-4">
        <div className="px-6 pt-5 pb-3">
          <h3 className="text-[#0e141b] dark:text-slate-100 text-lg font-bold leading-tight tracking-[-0.015em]">
            About this Subject
          </h3>
        </div>

        <div className="flex-grow bg-white dark:bg-slate-800 rounded-t-2xl shadow-inner-top p-6">
          <p className="text-slate-700 dark:text-slate-300 text-base leading-relaxed">
            Practice questions curated for <span className="font-semibold">{name}</span>.
            More detailed info will appear here in the next phase.
          </p>
        </div>
      </div>
    </div>
  );
}