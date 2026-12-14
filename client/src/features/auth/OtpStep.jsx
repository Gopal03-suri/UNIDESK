import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { OtpInput } from '../../components/ui/OtpInput';
import { friendlyFirebaseError, sendPhoneOtp } from '../../config/firebase';
import { sendEmailOtpApi, verifyEmailOtpApi, verifyPhoneApi } from './authApi';

export const OtpStep = ({
  channel,
  target,
  confirmation,
  onConfirmationUpdate,
  onBack,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (code) => {
    setLoading(true);
    try {
      if (channel === 'phone') {
        const cred = await confirmation.confirm(code);
        const idToken = await cred.user.getIdToken();
        const data = await verifyPhoneApi(idToken);
        onSuccess(data);
      } else {
        const data = await verifyEmailOtpApi({ email: target, otp: code });
        onSuccess(data);
      }
    } catch (err) {
      toast.error(channel === 'phone' ? friendlyFirebaseError(err) : err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      if (channel === 'phone') {
        const next = await sendPhoneOtp(target);
        onConfirmationUpdate(next);
      } else {
        await sendEmailOtpApi(target);
      }
      toast.success('New OTP sent');
    } catch (err) {
      toast.error(err.message);
      throw err;
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Change {channel}
      </button>
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
          Enter 6-digit OTP
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Sent to <span className="font-medium text-slate-800 dark:text-slate-200">{target}</span>
        </p>
      </div>
      <OtpInput
        onSubmit={handleVerify}
        onResend={handleResend}
        loading={loading}
        resending={resending}
      />
    </div>
  );
};
