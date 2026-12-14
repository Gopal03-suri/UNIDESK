import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { GraduationCap, Moon, Sun } from 'lucide-react';
import { Button } from '../ui/Button';
import { clearAuth, getUser, roleRoute } from '../../features/auth/authApi';

export const Navbar = () => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const user = getUser();

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('unidesk_theme', next ? 'dark' : 'light');
    setDark(next);
  };

  const handleLogout = () => {
    clearAuth();
    navigate('/auth');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-slate-900 dark:text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5] text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          UniDesk
        </Link>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
          >
            {dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {user ? (
            <>
              <Button variant="ghost" onClick={() => navigate(roleRoute(user.role))}>
                Dashboard
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => navigate('/auth')}>
                Login
              </Button>
              <Button onClick={() => navigate('/auth?tab=register')}>Get Started</Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
