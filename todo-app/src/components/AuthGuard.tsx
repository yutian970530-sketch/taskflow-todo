import { useState } from 'react';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';
import { ResetPasswordPage } from './ResetPasswordPage';
import { useAuth } from '../hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
}

/**
 * 认证守卫 —— 未登录时显示登录/注册页，登录后显示子组件
 */
export function AuthGuard({ children }: AuthGuardProps) {
  const auth = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');

  // 加载中
  if (auth.loading && !auth.user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-gray-500">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录
  if (!auth.user) {
    if (mode === 'register') {
      return (
        <RegisterPage
          onRegister={auth.signUp}
          onSwitchToLogin={() => { setMode('login'); auth.clearError(); }}
          loading={auth.loading}
          error={auth.error}
        />
      );
    }
    if (mode === 'reset') {
      return (
        <ResetPasswordPage
          onResetPassword={auth.resetPassword}
          onSwitchToLogin={() => { setMode('login'); auth.clearError(); }}
          loading={auth.loading}
          error={auth.error}
        />
      );
    }
    return (
      <LoginPage
        onLogin={auth.signIn}
        onSwitchToRegister={() => { setMode('register'); auth.clearError(); }}
        onSwitchToReset={() => { setMode('reset'); auth.clearError(); }}
        loading={auth.loading}
        error={auth.error}
      />
    );
  }

  // 已登录
  return <>{children}</>;
}
