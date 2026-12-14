import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { sendPhoneOtp } from '../../config/firebase';
import { loginApi, sendEmailOtpApi } from './authApi';
import { OtpStep } from './OtpStep';

const methods = [
  { id: 'password', label: 'Password' },
  { id: 'phone', label: 'Phone OTP' },
  { id: 'email', label: 'Email OTP' },
];

export const LoginForm = ({ onSuccess }) => {
  const [method, setMethod] = useState('password');
  const [loading, setLoading] = useState(false);
  const [otpState, setOtpState] = useState(null);
  const { register, handleSubmit, formState: { errors }, reset } = useForm({ shouldUnregister: true });

  const switchMethod = (id) => {
    setMethod(id);
    setOtpState(null);
    reset();
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (method === 'password') return onSuccess(await loginApi(data));
      if (method === 'phone') {
        const confirmation = await sendPhoneOtp(data.phone);
        toast.success('OTP sent to your phone');
        setOtpState({ channel: 'phone', target: data.phone, confirmation });
      } else {
        await sendEmailOtpApi(data.email);
        toast.success('OTP sent to your email');
        setOtpState({ channel: 'email', target: data.email });
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (otpState) {
    return (
      <OtpStep
        {...otpState}
        onConfirmationUpdate={(confirmation) => setOtpState((s) => ({ ...s, confirmation }))}
        onBack={() => setOtpState(null)}
        onSuccess={onSuccess}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
        {methods.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => switchMethod(m.id)}
            className={`rounded-lg py-1.5 text-xs font-medium transition cursor-pointer ${
              method === m.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {(method === 'password' || method === 'email') && (
          <Input
            label="Email"
            type="email"
            placeholder="you@university.edu"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
            })}
          />
        )}
        {method === 'password' && (
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            error={errors.password?.message}
            {...register('password', { required: 'Password is required' })}
          />
        )}
        {method === 'phone' && (
          <Input
            label="Phone Number"
            type="tel"
            placeholder="+919876543210"
            error={errors.phone?.message}
            {...register('phone', {
              required: 'Phone number is required',
              pattern: { value: /^\+\d{8,15}$/, message: 'Use country code, e.g. +919876543210' },
            })}
          />
        )}
        <Button type="submit" loading={loading} className="w-full">
          {method === 'password' ? 'Sign In' : 'Send OTP'}
        </Button>
      </form>
    </div>
  );
};
