import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { changePasswordApi, getToken, getUser, roleRoute, saveAuth } from './authApi';

export const ChangePasswordPage = () => {
  const navigate = useNavigate();
  const user = getUser();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await changePasswordApi({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      saveAuth({ token: getToken(), user: res.user });
      toast.success('Password updated');
      navigate(roleRoute(res.user.role), { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Set New Password</h2>
          <p className="text-xs text-[var(--muted)] mt-1">Please update your temporary password before continuing.</p>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
          {!user?.mustChangePassword && (
            <Input
              label="Current Password"
              type="password"
              error={errors.currentPassword?.message}
              {...register('currentPassword', { required: 'Current password is required' })}
            />
          )}
          <Input
            label="New Password"
            type="password"
            error={errors.newPassword?.message}
            {...register('newPassword', { required: 'New password is required', minLength: { value: 6, message: 'Minimum 6 characters' } })}
          />
          <Input
            label="Confirm Password"
            type="password"
            error={errors.confirm?.message}
            {...register('confirm', { validate: (v) => v === watch('newPassword') || 'Passwords do not match' })}
          />
          <Button type="submit" loading={loading} className="w-full">Update Password</Button>
        </form>
      </div>
    </AuthLayout>
  );
};
