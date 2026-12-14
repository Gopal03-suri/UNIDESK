import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DashboardLayout } from '../../components/layout/DashboardLayout';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { ProgramDepartmentSelect } from '../../components/ui/ProgramDepartmentSelect';
import { formatDept, getProfileApi, getToken, getUser, saveAuth, updateProfileApi, updateProfilePasswordApi } from './authApi';

export const ProfilePage = () => {
  const cached = getUser();
  const [user, setUser] = useState(cached);
  const [form, setForm] = useState({
    name: cached?.name || '',
    phone: cached?.phone || '',
    enrollmentNo: cached?.enrollmentNo || '',
    year: cached?.year || '',
  });
  const [program, setProgram] = useState(cached?.departmentId?.program || cached?.department?.program || '');
  const [departmentId, setDepartmentId] = useState(cached?.departmentId?._id || cached?.department?._id || '');
  const [saving, setSaving] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    getProfileApi()
      .then(({ user: u }) => {
        setUser(u);
        saveAuth({ token: getToken(), user: u });
        setForm({
          name: u.name || '',
          phone: u.phone || '',
          enrollmentNo: u.enrollmentNo || '',
          year: u.year || '',
        });
        const dept = u.departmentId || u.department;
        setProgram(dept?.program || '');
        setDepartmentId(dept?._id || '');
      })
      .catch((err) => toast.error(err.message));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        year: form.year,
      };
      if (form.phone.trim()) payload.phone = form.phone.trim();
      if (form.enrollmentNo.trim()) payload.enrollmentNo = form.enrollmentNo.trim();
      if (user?.role === 'student' && departmentId) payload.departmentId = departmentId;
      const res = await updateProfileApi(payload);
      setUser(res.user);
      saveAuth({ token: getToken(), user: res.user });
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match');
    setSavingPw(true);
    try {
      const res = await updateProfilePasswordApi({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      if (res.user) {
        setUser(res.user);
        saveAuth({ token: getToken(), user: res.user });
      }
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      toast.success('Password updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  const deptText = formatDept(user?.departmentId || user?.department);

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">My Profile</h1>
            <p className="text-sm text-[var(--muted)]">Manage your account details and password</p>
          </div>
          <Badge tone={user?.isVerified ? 'Resolved' : 'medium'}>
            {user?.isVerified ? 'Verified' : 'Unverified'}
          </Badge>
        </div>

        <Card className="p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 text-sm">
            <div>
              <p className="text-xs text-[var(--muted)]">Email</p>
              <p className="font-medium">{user?.email || 'N/A'}</p>
            </div>
            <div>
              <p className="text-xs text-[var(--muted)]">Role</p>
              <p className="font-medium capitalize">{user?.role}</p>
            </div>
            {(user?.role === 'hod' || user?.role === 'staff') && (
              <div className="sm:col-span-2">
                <p className="text-xs text-[var(--muted)]">Department</p>
                <p className="font-medium">{deptText || 'Not assigned'}</p>
              </div>
            )}
          </div>

          <form onSubmit={saveProfile} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <Input
                label="Phone"
                type="tel"
                placeholder="+919876543210"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              />
              <Input
                label="Enrollment No"
                placeholder="UNI2025001"
                value={form.enrollmentNo}
                onChange={(e) => setForm((f) => ({ ...f, enrollmentNo: e.target.value }))}
              />
              <Input
                label="Year / Semester"
                placeholder="e.g. 3rd Year / Sem 5"
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
              />
            </div>

            {user?.role === 'student' && (
              <div className="space-y-1.5">
                <ProgramDepartmentSelect
                  program={program}
                  departmentId={departmentId}
                  onProgramChange={setProgram}
                  onDepartmentChange={setDepartmentId}
                  required
                />
                <p className="text-xs text-[var(--muted)]">
                  Changing department affects which HOD receives your proposals and which polls you see.
                </p>
              </div>
            )}

            <div className="flex justify-end">
              <Button type="submit" loading={saving}>Save Changes</Button>
            </div>
          </form>
        </Card>

        <Card className="p-6 space-y-4">
          <h2 className="text-base font-bold">Change Password</h2>
          <form onSubmit={savePassword} className="space-y-3.5">
            {!user?.mustChangePassword && (
              <Input
                label="Current Password"
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
              />
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="New Password"
                type="password"
                required
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
              />
              <Input
                label="Confirm Password"
                type="password"
                required
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, confirmPassword: e.target.value }))}
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" variant="outline" loading={savingPw}>Update Password</Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};
