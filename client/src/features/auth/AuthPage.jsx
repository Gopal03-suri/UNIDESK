import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { roleRoute, saveAuth } from './authApi';
import { LoginForm } from './LoginForm';
import { RegisterForm } from './RegisterForm';

export const AuthPage = () => {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState(params.get('tab') === 'register' ? 'register' : 'login');

  useEffect(() => {
    setTab(params.get('tab') === 'register' ? 'register' : 'login');
  }, [params]);

  const switchTab = (next) => {
    setTab(next);
    setParams(next === 'register' ? { tab: 'register' } : {});
  };

  const handleSuccess = (data) => {
    saveAuth(data);
    toast.success('Signed in successfully');
    navigate(data.user.mustChangePassword ? '/change-password' : roleRoute(data.user.role), { replace: true });
  };

  return (
    <AuthLayout>
      <div className="mb-6 grid grid-cols-2 border-b border-slate-200 dark:border-slate-800">
        {['login', 'register'].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => switchTab(t)}
            className={`pb-3 text-sm font-semibold capitalize transition cursor-pointer border-b-2 ${
              tab === t
                ? 'border-[#4F46E5] text-[#4F46E5] dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'login' ? (
        <LoginForm onSuccess={handleSuccess} />
      ) : (
        <RegisterForm onSuccess={handleSuccess} />
      )}
    </AuthLayout>
  );
};
