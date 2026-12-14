import { useEffect, useRef, useState } from 'react';
import { Button } from './Button';

export const OtpInput = ({ onSubmit, onResend, loading, resending }) => {
  const [digits, setDigits] = useState(Array(6).fill(''));
  const [seconds, setSeconds] = useState(30);
  const refs = useRef([]);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const handleChange = (idx, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    if (clean && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = Array.from({ length: 6 }, (_, i) => pasted[i] || '');
    setDigits(next);
    refs.current[Math.min(pasted.length, 5)]?.focus();
  };

  const handleResend = async () => {
    await onResend();
    setSeconds(30);
    setDigits(Array(6).fill(''));
    refs.current[0]?.focus();
  };

  const code = digits.join('');

  return (
    <div className="space-y-5">
      <div className="flex justify-between gap-2" onPaste={handlePaste}>
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => (refs.current[i] = el)}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            autoFocus={i === 0}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="h-12 w-11 sm:w-12 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-center text-lg font-semibold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#4F46E5]"
          />
        ))}
      </div>
      <Button
        onClick={() => onSubmit(code)}
        loading={loading}
        disabled={code.length !== 6}
        className="w-full"
      >
        Verify & Continue
      </Button>
      <div className="text-center text-sm text-slate-500 dark:text-slate-400">
        {seconds > 0 ? (
          <span>Resend code in {seconds}s</span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={handleResend}
            className="font-medium text-[#4F46E5] hover:underline cursor-pointer disabled:opacity-50"
          >
            {resending ? 'Sending...' : 'Resend OTP'}
          </button>
        )}
      </div>
    </div>
  );
};
