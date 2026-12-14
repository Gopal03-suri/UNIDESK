import { useEffect, useState } from 'react';
import { HelpCircle, Megaphone, Search } from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { api, connectSocket } from '../../../lib/axios';

export const RightSidebar = () => {
  const [q, setQ] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [faqs, setFaqs] = useState([]);

  useEffect(() => {
    api.get('/announcements').then((r) => setAnnouncements(r.data.announcements || [])).catch(() => {});
    const socket = connectSocket();
    socket?.on('announcement', (a) => setAnnouncements((prev) => [a, ...prev]));
    return () => socket?.disconnect();
  }, []);

  useEffect(() => {
    api.get('/faqs', { params: q ? { q } : {} }).then((r) => setFaqs(r.data.faqs || [])).catch(() => {});
  }, [q]);

  return (
    <div className="space-y-4">
      <Card className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-[#4F46E5]" />
          <h2 className="text-sm font-semibold">Announcements</h2>
        </div>
        {announcements.length === 0 ? (
          <p className="text-xs text-[var(--muted)]">No active announcements.</p>
        ) : announcements.map((a) => (
          <div key={a._id || a.title} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-xs">
            <p className="font-semibold">{a.title}</p>
            <p className="mt-1 text-[var(--muted)]">{a.body}</p>
          </div>
        ))}
      </Card>
      <Card id="help" className="p-5 space-y-3">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-teal-600" />
          <h2 className="text-sm font-semibold">Quick Help</h2>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[var(--muted)]" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search FAQ..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-8 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
          />
        </div>
        <div className="space-y-2.5 text-xs">
          {faqs.length === 0 ? (
            <p className="text-[var(--muted)]">No matching FAQs.</p>
          ) : (
            faqs.map((f) => (
              <div key={f._id || f.question} className="border-b border-[var(--border)] pb-2 last:border-0 last:pb-0">
                <p className="font-medium">{f.question}</p>
                <p className="mt-0.5 text-[var(--muted)]">{f.answer}</p>
              </div>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
