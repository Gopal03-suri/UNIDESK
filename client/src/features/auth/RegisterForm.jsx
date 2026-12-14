import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ProgramDepartmentSelect } from '../../components/ui/ProgramDepartmentSelect';
import { sendPhoneOtp } from '../../config/firebase';
import { registerApi, sendEmailOtpApi } from './authApi';
import { OtpStep } from './OtpStep';

export const RegisterForm = ({ onSuccess }) => {
  const [channel, setChannel] = useState('email');
  const [loading, setLoading] = useState(false);
  const [otpState, setOtpState] = useState(null);
  const [program, setProgram] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    if (!departmentId) return toast.error('Please select a program and department');
    setLoading(true);
    try {
      await registerApi({ ...data, departmentId });
      if (channel === 'phone') {
        const confirmation = await sendPhoneOtp(data.phone);
        toast.success('Account created! Enter phone OTP');
        setOtpState({ channel: 'phone', target: data.phone, confirmation });
      } else {
        await sendEmailOtpApi(data.email);
        toast.success('Account created! Enter email OTP');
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-3.5">
      <Input
        label="Full Name"
        placeholder="Aarav Sharma"
        error={errors.name?.message}
        {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
      />
      <Input
        label="Enrollment No"
        placeholder="UNI2025001"
        error={errors.enrollmentNo?.message}
        {...register('enrollmentNo', { required: 'Enrollment number is required', minLength: { value: 3, message: 'Min 3 characters' } })}
      />
      <Input
        label="Email"
        type="email"
        placeholder="student@university.edu"
        error={errors.email?.message}
        {...register('email', {
          required: 'Email is required',
          pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email' },
        })}
      />
      <Input
        label="Phone Number"
        type="tel"
        placeholder="+919876543210"
        error={errors.phone?.message}
        {...register('phone', {
          required: 'Phone is required',
          pattern: { value: /^\+\d{8,15}$/, message: 'Use country code, e.g. +919876543210' },
        })}
      />
      <Input
        label="Password"
        type="password"
        placeholder="Min 6 characters"
        error={errors.password?.message}
        {...register('password', { required: 'Password is required', minLength: { value: 6, message: 'Min 6 characters' } })}
      />
      <ProgramDepartmentSelect
        program={program}
        departmentId={departmentId}
        onProgramChange={setProgram}
        onDepartmentChange={setDepartmentId}
        required
      />
      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-300">
          Verify account via
        </span>
        <div className="grid grid-cols-2 gap-2">
          {['email', 'phone'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChannel(c)}
              className={`rounded-xl border py-2 text-sm font-medium capitalize transition cursor-pointer ${
                channel === c
                  ? 'border-[#4F46E5] bg-indigo-50 dark:bg-indigo-950/50 text-[#4F46E5] dark:text-indigo-300'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              {c} OTP
            </button>
          ))}
        </div>
      </div>
      <Button type="submit" loading={loading} className="w-full">
        Create Student Account
      </Button>
    </form>
  );
};
