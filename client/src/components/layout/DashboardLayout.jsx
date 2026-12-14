import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { AlertTriangle, BarChart3, Bell, Building2, Calendar, Columns3, FileText, GraduationCap, HelpCircle, LayoutDashboard, LogOut, Megaphone, Moon, PlusCircle, Search, Sun, Ticket, User, Users } from 'lucide-react';
import { toast } from 'sonner';
import { ChatWidget } from '../../features/chatbot/ChatWidget';
import { NotificationBell } from '../../features/notifications/NotificationBell';
import { clearAuth, getToken, getUser, saveAuth, updateProfileApi } from '../../features/auth/authApi';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { ProgramDepartmentSelect } from '../ui/ProgramDepartmentSelect';

const studentNav = [
  { to: '/student/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/student/tickets/new', label: 'Raise Problem', icon: PlusCircle },
  { to: '/student/tickets', label: 'My Tickets', icon: Ticket },
  { action: 'scroll', home: '/student/dashboard', id: 'appointments', label: 'Appointments', icon: Calendar },
  { action: 'notifications', label: 'Notifications', icon: Bell },
  { action: 'scroll', home: '/student/dashboard', id: 'help', label: 'Help / FAQ', icon: HelpCircle },
  { to: '/profile', label: 'My Profile', icon: User },
];

const staffNav = [
  { to: '/staff/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/staff/tickets', label: 'Department Tickets', icon: Ticket },
  { to: '/staff/kanban', label: 'Kanban', icon: Columns3 },
  { to: '/staff/appointments', label: 'Appointments', icon: Calendar },
  { action: 'scroll', home: '/staff/appointments', id: 'canned', label: 'Canned Replies', icon: FileText },
  { action: 'notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'My Profile', icon: User },
];

const adminNav = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/departments', label: 'Departments', icon: Building2 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/tickets', label: 'All Tickets', icon: Ticket },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/profile', label: 'My Profile', icon: User },
];

const hodNav = [
  { to: '/hod/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ...staffNav.slice(1, -2),
  { to: '/hod/team', label: 'Team', icon: Users },
  { to: '/hod/escalations', label: 'Escalations', icon: AlertTriangle },
  { to: '/hod/reports', label: 'Reports', icon: BarChart3 },
  ...staffNav.slice(-2),
];

export const DashboardLayout = ({ children }) => {
  const navigate = useNavigate();
  const user = getUser();
  const isAdmin = user?.role === 'admin';
  const isHod = user?.role === 'hod';
  const isStaff = ['staff', 'hod'].includes(user?.role);
  const navLinks = isAdmin ? adminNav : isHod ? hodNav : isStaff ? staffNav : studentNav;
  const homePath = isAdmin ? '/admin/dashboard' : isHod ? '/hod/dashboard' : isStaff ? '/staff/dashboard' : '/student/dashboard';
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const missingDept = user?.role === 'student' && !(user?.departmentId?._id || user?.departmentId || user?.department?._id || user?.department);
  const [deptPromptOpen, setDeptPromptOpen] = useState(() => missingDept && !sessionStorage.getItem('unidesk_dept_prompt_seen'));
  const [promptProgram, setPromptProgram] = useState('');
  const [promptDeptId, setPromptDeptId] = useState('');
  const [savingDept, setSavingDept] = useState(false);

  const toggleTheme = () => {
    const next = !dark;
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('unidesk_theme', next ? 'dark' : 'light');
    setDark(next);
  };

  const logout = () => { clearAuth(); sessionStorage.removeItem('unidesk_dept_prompt_seen'); navigate('/auth', { replace: true }); };

  const handleAction = (item) => {
    if (item.action === 'notifications') return window.dispatchEvent(new Event('unidesk:open-notifications'));
    navigate(item.home);
    setTimeout(() => document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' }), 150);
  };

  const saveStudentDept = async (e) => {
    e.preventDefault();
    if (!promptDeptId) return toast.error('Please select a program and department');
    setSavingDept(true);
    try {
      const res = await updateProfileApi({ departmentId: promptDeptId });
      saveAuth({ token: getToken(), user: res.user });
      sessionStorage.setItem('unidesk_dept_prompt_seen', '1');
      setDeptPromptOpen(false);
      toast.success('Department saved');
      window.location.reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingDept(false);
    }
  };

  const itemCls = (active) =>
    `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition cursor-pointer ${
      active ? 'bg-indigo-50 text-[#4F46E5] dark:bg-indigo-950/50 dark:text-indigo-300' : 'text-[var(--muted)] hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-[var(--text)]'
    }`;

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      <aside className="hidden lg:flex w-64 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-4">
        <Link to={homePath} className="flex items-center gap-2.5 px-2 py-2 font-bold text-lg">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5] text-white"><GraduationCap className="h-5 w-5" /></span>UniDesk
        </Link>
        <nav className="mt-6 flex-1 space-y-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return item.to ? (
              <NavLink key={item.label} to={item.to} end className={({ isActive }) => itemCls(isActive)}><Icon className="h-4 w-4" />{item.label}</NavLink>
            ) : (
              <button key={item.label} type="button" onClick={() => handleAction(item)} className={itemCls(false)}><Icon className="h-4 w-4" />{item.label}</button>
            );
          })}
        </nav>
        <button type="button" onClick={logout} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"><LogOut className="h-4 w-4" /> Logout</button>
      </aside>
      <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/90 px-4 py-3 backdrop-blur">
          <form onSubmit={(e) => { e.preventDefault(); if (search.trim()) navigate(`${isAdmin ? '/admin/tickets' : isStaff ? '/staff/tickets' : '/student/tickets'}?q=${encodeURIComponent(search.trim())}`); }} className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--muted)]" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ticket # or title..." className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]" />
          </form>
          <div className="flex items-center gap-2">
            <NotificationBell />
            <button type="button" onClick={toggleTheme} aria-label="Toggle theme" className="rounded-xl p-2 text-[var(--muted)] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">{dark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}</button>
            <div className="relative">
              <button type="button" onClick={() => setMenuOpen((o) => !o)} className="flex h-9 w-9 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-bold text-white cursor-pointer">{(user?.name || 'U')[0].toUpperCase()}</button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 shadow-lg z-50">
                  <div className="px-3 py-2 border-b border-[var(--border)]"><p className="text-sm font-semibold truncate">{user?.name}</p><p className="text-xs text-[var(--muted)] capitalize">{user?.role}</p></div>
                  <button type="button" onClick={() => { setMenuOpen(false); navigate('/profile'); }} className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"><User className="h-3.5 w-3.5" /> My Profile</button>
                  <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"><LogOut className="h-3.5 w-3.5" /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">{children}</main>
      </div>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-around border-t border-[var(--border)] bg-[var(--surface)] py-2">
        {navLinks.slice(0, 4).map((item) => {
          const Icon = item.icon;
          return item.to ? (
            <NavLink key={item.label} to={item.to} end className={({ isActive }) => `flex flex-col items-center gap-0.5 text-[10px] font-medium ${isActive ? 'text-[#4F46E5]' : 'text-[var(--muted)]'}`}><Icon className="h-5 w-5" />{item.label.split(' ')[0]}</NavLink>
          ) : (
            <button key={item.label} type="button" onClick={() => handleAction(item)} className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-[var(--muted)] cursor-pointer"><Icon className="h-5 w-5" />{item.label.split(' ')[0]}</button>
          );
        })}
        <button type="button" onClick={logout} className="flex flex-col items-center gap-0.5 text-[10px] font-medium text-red-500 cursor-pointer"><LogOut className="h-5 w-5" />Logout</button>
      </nav>
      <Modal open={deptPromptOpen} onClose={() => { sessionStorage.setItem('unidesk_dept_prompt_seen', '1'); setDeptPromptOpen(false); }} title="Select Your Program & Department">
        <form onSubmit={saveStudentDept} className="space-y-4">
          <p className="text-xs text-[var(--muted)]">Please select your Program and Department so UniVoice proposals and polls route to the right HOD.</p>
          <ProgramDepartmentSelect
            program={promptProgram}
            departmentId={promptDeptId}
            onProgramChange={setPromptProgram}
            onDepartmentChange={setPromptDeptId}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => { sessionStorage.setItem('unidesk_dept_prompt_seen', '1'); setDeptPromptOpen(false); }}>Later</Button>
            <Button type="submit" loading={savingDept}>Save Department</Button>
          </div>
        </form>
      </Modal>
      {user?.role === 'student' && <ChatWidget />}
    </div>
  );
};
