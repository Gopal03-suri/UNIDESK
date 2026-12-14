import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router';
import { CheckCircle2, Paperclip, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { suggestCategoryApi } from '../chatbot/chatApi';
import { createTicketApi, getDepartmentsApi } from './ticketsApi';

export const NewTicketPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [depts, setDepts] = useState([]);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [created, setCreated] = useState(null);
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({ defaultValues: { priority: 'medium', isAnonymous: false, description: '' } });

  const activeDept = depts.find((d) => d._id === watch('departmentId'));
  const activeCat = activeDept?.categories?.find((c) => c.name === watch('category'));
  const desc = watch('description') || '';

  useEffect(() => { getDepartmentsApi().then(setDepts).catch((e) => toast.error(e.message)); }, []);
  useEffect(() => {
    const d = state?.draft;
    if (!d || !depts.length) return;
    if (d.departmentId) setValue('departmentId', d.departmentId);
    if (d.category) setValue('category', d.category);
    if (d.title) setValue('title', d.title);
    if (d.description) setValue('description', d.description);
    if (d.priority) setValue('priority', d.priority);
  }, [state, depts, setValue]);

  const suggestCategory = async () => {
    const title = (watch('title') || '').trim();
    if (title.length < 3) return toast.error('Enter a title first to suggest a category');
    setSuggesting(true);
    try {
      const { suggestion } = await suggestCategoryApi({ title, description: desc });
      if (!suggestion) return toast.info('Could not match a category; please select manually');
      setValue('departmentId', suggestion.departmentId);
      setValue('category', suggestion.category);
      setValue('priority', suggestion.priority);
      toast.success('Category suggested');
    } catch (e) { toast.error(e.message); } finally { setSuggesting(false); }
  };

  const onFiles = (e) => {
    const picked = Array.from(e.target.files || []).slice(0, 3);
    setFiles(picked.map((file) => ({ file, preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null })));
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(data).forEach(([k, v]) => fd.append(k, v));
      files.forEach(({ file }) => fd.append('attachments', file));
      const ticket = await createTicketApi(fd);
      setCreated(ticket);
      toast.success(`Ticket ${ticket.ticketNo} submitted`);
    } catch (err) { toast.error(err.message); } finally { setLoading(false); }
  };

  if (created) {
    return (
      <DashboardLayout>
        <Card className="mx-auto max-w-lg p-8 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
          <h1 className="text-xl font-bold">Problem Submitted!</h1>
          <p className="text-sm text-[var(--muted)]">Ticket number: <span className="font-mono font-semibold text-[var(--text)]">{created.ticketNo}</span></p>
          <div className="flex justify-center gap-3 pt-2">
            <Button onClick={() => navigate(`/student/tickets/${created._id}`)}>Track Ticket</Button>
            <Button variant="outline" onClick={() => navigate('/student/dashboard')}>Dashboard</Button>
          </div>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-5">
        <h1 className="text-2xl font-bold">Raise a New Problem</h1>
        <Card className="p-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Department</label>
                <select {...register('departmentId', { required: 'Select a department', onChange: () => setValue('category', '') })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm">
                  <option value="">Choose department...</option>
                  {depts.map((d) => <option key={d._id} value={d._id}>{d.program ? `${d.program} - ${d.name}` : d.name}</option>)}
                </select>
                {errors.departmentId && <p className="text-xs text-red-500">{errors.departmentId.message}</p>}
              </div>
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Category</label>
                <select disabled={!activeDept} {...register('category', { required: 'Select a category' })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm disabled:opacity-50">
                  <option value="">Choose category...</option>
                  {(activeDept?.categories || []).map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
                </select>
                {activeCat && <p className="text-xs text-teal-600">Expected resolution: ~{activeCat.slaHours} hours</p>}
                {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
              </div>
            </div>
            <Input label="Title" placeholder="Brief summary of the issue" error={errors.title?.message} {...register('title', { required: 'Title required', minLength: { value: 3, message: 'Min 3 characters' } })} />
            <div className="flex justify-end">
              <Button variant="outline" loading={suggesting} onClick={suggestCategory} className="px-3 py-1.5 text-xs"><Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" /> Suggest category</Button>
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm"><label className="font-medium">Description</label><span className="text-xs text-[var(--muted)]">{desc.length}/2000</span></div>
              <textarea rows={4} maxLength={2000} placeholder="Explain what happened..." {...register('description', { required: 'Description required', minLength: { value: 10, message: 'Min 10 characters' } })} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#4F46E5]" />
              {errors.description && <p className="text-xs text-red-500">{errors.description.message}</p>}
            </div>
            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div className="space-y-1.5">
                <label className="block text-sm font-medium">Priority</label>
                <select {...register('priority')} className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-sm">
                  <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                </select>
              </div>
              <label className="flex items-center gap-2.5 pt-5 text-sm cursor-pointer"><input type="checkbox" {...register('isAnonymous')} className="h-4 w-4 accent-[#4F46E5]" /> Submit anonymously</label>
            </div>
            <div className="space-y-2">
              <label className="inline-flex items-center gap-2 rounded-xl border border-dashed border-[var(--border)] px-4 py-2.5 text-xs font-medium cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                <Paperclip className="h-4 w-4" /> Attach up to 3 files (PDF/JPG/PNG, max 5MB)<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={onFiles} className="hidden" />
              </label>
              {files.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {files.map(({ file, preview }, idx) => (
                    <div key={idx} className="flex items-center gap-2 rounded-lg border border-[var(--border)] p-1.5 text-xs">
                      {preview && <img src={preview} alt={file.name} className="h-8 w-8 rounded object-cover" />}
                      <span className="max-w-[120px] truncate">{file.name}</span>
                      <button type="button" onClick={() => setFiles((f) => f.filter((_, i) => i !== idx))} className="cursor-pointer"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Button type="submit" loading={loading} className="w-full">Submit Ticket</Button>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
