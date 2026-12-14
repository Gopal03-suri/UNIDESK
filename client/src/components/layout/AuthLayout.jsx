import { useState } from 'react';
import { Link } from 'react-router';
import { GraduationCap, Moon, ShieldCheck, Sun } from 'lucide-react';

export const AuthLayout = ({ children }) => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('unidesk_theme', next ? 'dark' : 'light');
    setDark(next);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-slate-50 dark:bg-slate-950">
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-[#4F46E5] via-indigo-600 to-violet-700 p-12 text-white">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-bold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <GraduationCap className="h-6 w-6" />
          </span>
          UniDesk
        </Link>
        <div className="space-y-4 max-w-md">
          <h1 className="text-4xl font-bold leading-tight">Skip the queue. Solve it online.</h1>
          <p className="text-indigo-100 text-base">
            One unified campus help desk for academic, hostel, exam, and administrative requests.
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-indigo-100">
          <ShieldCheck className="h-4 w-4" />
          <span>Verified university portal for students, staff & faculty</span>
        </div>
      </div>
      <div className="relative flex items-center justify-center p-4 sm:p-8">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          className="absolute right-4 top-4 rounded-xl p-2 text-slate-600 hover:bg-slate-200 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
        >
          {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
        <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
          {children}
        </div>
        <div id="recaptcha-container" />
      </div>
    </div>
  );
};
