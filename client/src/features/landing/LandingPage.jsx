import { useNavigate } from 'react-router';
import {
  ArrowRight, Bell, Bot, CheckCircle2, Clock, FileText, GitMerge,
  GraduationCap, LayoutDashboard, QrCode, Radio, ShieldCheck, Sparkles, ThumbsUp,
} from 'lucide-react';
import { Navbar } from '../../components/layout/Navbar';
import { Button } from '../../components/ui/Button';
import { getToken, getUser, roleRoute } from '../auth/authApi';

const steps = [
  { img: '/images/step1.webp', icon: FileText, title: '1. Submit your request', desc: 'Pick a category, describe your issue, and attach details in under a minute.' },
  { img: '/images/step2.webp', icon: GitMerge, title: '2. Routed automatically', desc: 'UniDesk assigns your ticket to the right staff member or HOD immediately.' },
  { img: '/images/step3.webp', icon: CheckCircle2, title: '3. Track & resolve', desc: 'Follow live status updates and get notified the moment your issue is solved.' },
];

const stats = [
  { value: '4 Roles', label: 'Student, Staff, HOD & Admin' },
  { value: '24/7 Tracking', label: 'Real-time ticket timeline' },
  { value: '0 Queues', label: 'Solve campus issues online' },
  { value: 'AI Help', label: 'Instant answers & drafts' },
];

const features = [
  { icon: GitMerge, title: 'Auto Routing', desc: 'Issues reach the exact department and category owner instantly.' },
  { icon: Radio, title: 'Live Tracker', desc: 'Follow every step from submission to closure in real time.' },
  { icon: QrCode, title: 'Appointment + QR', desc: 'Book campus desk visits with quick QR check-in slots.' },
  { icon: Bot, title: 'AI Chatbot', desc: 'Search campus FAQs, track tickets, or draft issues in seconds.' },
  { icon: Clock, title: 'Deadline + Auto Escalation', desc: 'SLA timers escalate overdue tickets straight to the HOD.' },
  { icon: LayoutDashboard, title: 'Role-based Dashboards', desc: 'Tailored workspaces for every university stakeholder.' },
];

const roles = [
  { name: 'Student', badge: 'bg-blue-100 text-blue-700 dark:bg-blue-950/70 dark:text-blue-300', border: 'border-t-blue-500', items: ['Raise tickets in 60s', 'Track live SLA countdowns', '24/7 AI FAQ & draft help'] },
  { name: 'Staff', badge: 'bg-teal-100 text-teal-700 dark:bg-teal-950/70 dark:text-teal-300', border: 'border-t-teal-500', items: ['Department queue & Kanban', 'Canned replies & notes', 'Schedule student visits'] },
  { name: 'HOD', badge: 'bg-orange-100 text-orange-700 dark:bg-orange-950/70 dark:text-orange-300', border: 'border-t-orange-500', items: ['Monitor staff workload', 'Handle SLA escalations', 'Configure category SLAs'] },
  { name: 'Admin', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300', border: 'border-t-purple-500', items: ['University-wide analytics', 'Manage depts, staff & FAQs', 'Broadcast announcements'] },
];

const campusPhotos = [
  { src: '/images/campus.webp', alt: 'University main campus courtyard', caption: 'Central Campus Desk' },
  { src: '/images/library.webp', alt: 'Students studying in university library', caption: '24/7 Digital Support' },
  { src: '/images/students.webp', alt: 'Students collaborating on campus', caption: 'Built for Student Life' },
];

const stepper = ['Submitted', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
const cardCls = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm transition hover:-translate-y-1 hover:shadow-md';

export const LandingPage = () => {
  const navigate = useNavigate();
  const user = getToken() ? getUser() : null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white">
      <Navbar />
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 pt-24 sm:pt-28 pb-16 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <span className="inline-block rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3.5 py-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-300">
              University Help Desk
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Skip the queue. Solve it online.
            </h1>
            <p className="mx-auto lg:mx-0 mt-5 max-w-xl text-base sm:text-lg text-slate-600 dark:text-slate-400">
              Submit campus tickets, track resolutions in real time, and get faster answers from departments without standing in line.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              {user ? (
                <Button onClick={() => navigate(roleRoute(user.role))} className="px-6 py-3">
                  Go to Dashboard <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <>
                  <Button onClick={() => navigate('/auth?tab=register')} className="px-6 py-3">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                  <Button variant="outline" onClick={() => navigate('/auth')} className="px-6 py-3">Login</Button>
                </>
              )}
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-full bg-gradient-to-tr from-indigo-500/30 via-indigo-400/20 to-teal-400/20 blur-3xl" />
            <img src="/images/hero.webp" alt="UniDesk student support portal preview" width={640} height={460} className="relative w-full h-72 sm:h-96 rounded-2xl shadow-xl object-cover dark:border dark:border-slate-800 dark:opacity-90" />
            <div className="relative sm:absolute sm:-bottom-6 sm:left-6 sm:right-6 mt-4 sm:mt-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur p-4 shadow-xl space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 px-2.5 py-1 font-medium text-[#4F46E5] dark:text-indigo-300">
                  <Bell className="h-3.5 w-3.5" /> Notification · IT & Wi-Fi
                </span>
                <span className="rounded-full bg-teal-100 dark:bg-teal-950/70 px-2.5 py-0.5 font-semibold text-teal-700 dark:text-teal-300">In Progress</span>
              </div>
              <div className="grid grid-cols-5 gap-1 text-center text-[10px]">
                {stepper.map((s, i) => (
                  <div key={s} className="space-y-1">
                    <div className={`h-1.5 rounded-full ${i <= 2 ? 'bg-[#4F46E5]' : 'bg-slate-200 dark:bg-slate-800'}`} />
                    <span className={i <= 2 ? 'font-semibold text-[#4F46E5] dark:text-indigo-300' : 'text-slate-400'}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((s) => (
              <div key={s.value} className={`${cardCls} p-5 text-center`}>
                <p className="text-xl sm:text-2xl font-bold text-[#4F46E5] dark:text-indigo-400">{s.value}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl sm:text-3xl font-bold">How it works</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map(({ img, icon: Icon, title, desc }) => (
              <div key={title} className={`${cardCls} p-6`}>
                <img src={img} alt={title} width={360} height={180} loading="lazy" className="mb-4 h-36 w-full rounded-2xl shadow object-cover dark:border dark:border-slate-800 dark:opacity-90" />
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl sm:text-3xl font-bold">Everything you need for campus support</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className={`${cardCls} p-6`}>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-[#4F46E5] dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl sm:text-3xl font-bold">One platform, four dashboards</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {roles.map((r) => (
              <div key={r.name} className={`${cardCls} border-t-4 ${r.border} p-6`}>
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${r.badge}`}>{r.name}</span>
                <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                  {r.items.map((item) => (
                    <li key={item} className="flex items-start gap-2"><ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#4F46E5]" />{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 grid lg:grid-cols-2 gap-6">
          <div className={`${cardCls} p-6 sm:p-8 flex flex-col justify-between gap-5`}>
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:text-indigo-300">
                <ThumbsUp className="h-3.5 w-3.5" /> UniVoice
              </span>
              <h3 className="text-xl font-bold">Campus decisions shaped by students</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Suggest improvements. Vote on campus decisions. Branch and security proposals reviewed by your HOD.
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs">
              <div className="flex justify-between font-semibold"><span>Extend Library Hours to Midnight</span><span className="text-emerald-600 dark:text-emerald-400">72% Yes</span></div>
              <div className="flex h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="w-[72%] bg-[#4F46E5]" /><div className="w-[28%] bg-slate-300 dark:bg-slate-600" />
              </div>
              <div className="flex justify-between text-slate-500 dark:text-slate-400"><span>Yes · 72%</span><span>No · 28%</span></div>
            </div>
          </div>

          <div className={`${cardCls} p-6 sm:p-8 flex flex-col justify-between gap-4`}>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4F46E5] dark:text-indigo-300">
              <Sparkles className="h-4 w-4" /> AI Chatbot Preview
            </div>
            <div className="space-y-3 text-xs">
              <div className="ml-auto max-w-[80%] rounded-xl bg-[#4F46E5] px-3.5 py-2.5 text-white">
                Hostel Block B Wi-Fi is disconnecting every 10 minutes.
              </div>
              <div className="max-w-[85%] rounded-xl bg-slate-100 dark:bg-slate-800 px-3.5 py-2.5 text-slate-700 dark:text-slate-200">
                I found no active outage notice. I have drafted an IT & Wi-Fi ticket with a 12h SLA ready for you to submit.
              </div>
            </div>
            <div className="flex justify-end">
              <Button onClick={() => navigate(user ? '/student/tickets/new' : '/auth?tab=register')} className="px-4 py-2 text-xs">
                Raise Ticket <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-center text-2xl sm:text-3xl font-bold">Campus life</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {campusPhotos.map((p) => (
              <div key={p.src} className="group overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
                <img src={p.src} alt={p.alt} width={400} height={260} loading="lazy" className="h-52 w-full rounded-2xl shadow object-cover transition-transform duration-300 group-hover:scale-105 dark:border dark:border-slate-800 dark:opacity-90" />
                <p className="p-4 text-sm font-semibold text-center">{p.caption}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="relative overflow-hidden rounded-2xl shadow-lg">
            <img src="/images/cta-bg.webp" alt="University campus background" width={1200} height={360} loading="lazy" className="absolute inset-0 h-full w-full rounded-2xl shadow object-cover dark:border dark:border-slate-800 dark:opacity-90" />
            <div className="relative bg-indigo-600/80 px-6 py-16 text-center text-white space-y-4">
              <h2 className="text-2xl sm:text-4xl font-bold">Ready to skip the campus queue?</h2>
              <p className="mx-auto max-w-xl text-sm sm:text-base text-indigo-100">Join students and departments resolving campus requests faster on UniDesk.</p>
              <Button onClick={() => navigate(user ? roleRoute(user.role) : '/auth?tab=register')} className="!bg-white !text-[#4F46E5] hover:!bg-indigo-50 px-6 py-3">
                {user ? 'Go to Dashboard' : 'Get Started'} <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-slate-200 dark:border-slate-800 py-6 px-4">
        <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#4F46E5] text-white"><GraduationCap className="h-4 w-4" /></span>
            UniDesk
          </span>
          <span>© {new Date().getFullYear()} UniDesk. Built for campus support.</span>
        </div>
      </footer>
    </div>
  );
};
