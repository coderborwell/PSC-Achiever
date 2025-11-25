import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export default function HomeScreen() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

    // Load subjects from Firestore
  useEffect(() => {
    async function loadSubjects() {
      setLoading(true);

      const querySnapshot = await getDocs(collection(db, "questions"));
      const items = [];

      querySnapshot.forEach((doc) => {
        const d = doc.data();
        items.push({
          id: doc.id,
          name: d.name,
          icon: d.icon || "menu_book",
          type: d.type,
        });
      });

      // Sort: categories first, then practice last
      items.sort((a, b) => {
        if (a.type === "practice") return 1;
        if (b.type === "practice") return -1;
        return a.name.localeCompare(b.name);
      });

      setSubjects(items);
      setLoading(false);
    }

    loadSubjects();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-xl font-semibold">
        Loading...
      </div>
    );
  }

  return (
    <div className="relative flex h-auto min-h-screen w-full flex-col group/design-root overflow-x-hidden">
      {/* Header */}
      <div className="pt-8 pb-3 px-4">
        <h1 className="text-[#0e141b] dark:text-slate-100 tracking-light text-[32px] font-bold leading-tight text-center">
          PSC Achiever
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-base font-normal leading-normal text-center pt-1">
          Practice. Improve. Succeed.
        </p>
      </div>

      {/* Illustration */}
      <div className="flex w-full items-center justify-center px-4 pt-4 pb-5">
        <div className="w-full max-w-[280px] aspect-square rounded-2xl bg-white dark:bg-slate-800 shadow-md p-4">
          <div
            className="h-full w-full bg-center bg-no-repeat bg-contain"
            style={{
              backgroundImage:
                'url("https://lh3.googleusercontent.com/aida-public/AB6AXuCkS6jT_6ZzrvErb13TdiJJ5KUpndY4p4xyOe0jHWpo3ObEZr5vMezjhVxhgL7mteNGJyOP25BbxwWOpQxU0qhp3O3sCC1_fkNPr0asWX-55m7erf5gM5aMzZRDq9CIXRe41yGCgnuNzdMqri193aDgIPcJAQLyYFv1mB-oojJuYkSjC-Oor1SvsUK6IlMiC7LRIcIavYuBlPFf34n2c2LYS3R9MHPBYzhjGHA8Y2k88D08_heYMurkXvBobihpRbLrSlpjF8fYQhg")',
            }}
          ></div>
        </div>
      </div>

      {/* Start Button */}
      <div className="flex px-4 py-4 justify-center">
        <button
          onClick={() => navigate("/practice")}
          className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-full h-14 px-5 flex-1 bg-gradient-to-b from-primary to-primary-dark text-slate-50 text-lg font-bold leading-normal tracking-[0.015em] shadow-lg shadow-primary/30 transform hover:-translate-y-1 transition-transform duration-200"
        >
          <span className="truncate">Start Practice</span>
        </button>
      </div>

      {/* Subjects */}
      <div className="flex-grow flex flex-col mt-4">
        <div className="px-6 pt-5 pb-3">
          <h3 className="text-[#0e141b] dark:text-slate-100 text-lg font-bold leading-tight tracking-[-0.015em]">
            Choose a Subject
          </h3>
        </div>

        <div className="flex-grow bg-white dark:bg-slate-800 rounded-t-2xl shadow-inner-top">
          <div className="grid grid-cols-2 gap-4 px-4 py-5">
            {subjects
            .filter(item => item.type !== "practice")
            .map((item) => (
              <div
                key={item.name}
                onClick={() => navigate(`/subject/${item.name}`)}
                className="flex flex-col items-center justify-center gap-2 rounded-xl bg-background-light dark:bg-slate-700/50 p-4 aspect-square shadow-sm border border-slate-200 dark:border-slate-700 transition-transform duration-200 ease-in-out hover:-translate-y-1 hover:shadow-md cursor-pointer"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <span className="material-symbols-outlined text-primary text-2xl">
                    {item.icon}
                  </span>
                </div>
                <p className="text-slate-800 dark:text-slate-200 text-sm font-medium text-center">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}