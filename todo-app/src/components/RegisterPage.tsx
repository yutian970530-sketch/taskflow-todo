import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { UserPlus, Mail, Lock, AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';

interface RegisterPageProps {
  onRegister: (email: string, password: string) => Promise<boolean>;
  onSwitchToLogin: () => void;
  loading: boolean;
  error: string | null;
}

/**
 * 注册页面
 */
export function RegisterPage({ onRegister, onSwitchToLogin, loading, error }: RegisterPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [registered, setRegistered] = useState(false);

  const passwordMatch = password && confirmPassword && password === confirmPassword;
  const canSubmit = email && password.length >= 6 && passwordMatch;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    const success = await onRegister(email, password);
    if (success) setRegistered(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-sm"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-500/10 ring-1 ring-indigo-500/20">
            <UserPlus className="h-7 w-7 text-indigo-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">注册 TaskFlow</h1>
          <p className="mt-1 text-sm text-gray-500">创建账号开始管理任务</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mb-4 flex items-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400"
            >
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">
                邮箱
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition-all focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:border-indigo-500/50 dark:focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">
                密码（至少 6 位）
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="至少 6 位密码"
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-10 text-sm text-gray-900 outline-none transition-all focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:focus:border-indigo-500/50 dark:focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-gray-500 dark:text-gray-400">
                确认密码
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="再次输入密码"
                required
                className={`w-full rounded-lg border py-2.5 pl-3 pr-3 text-sm text-gray-900 outline-none transition-all dark:text-gray-200 ${
                  confirmPassword && !passwordMatch
                    ? 'border-red-300 bg-red-50 dark:border-red-500/50 dark:bg-red-500/5'
                    : confirmPassword && passwordMatch
                      ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-500/50 dark:bg-emerald-500/5'
                      : 'border-gray-200 bg-gray-50 dark:border-gray-700 dark:bg-gray-800'
                }`}
              />
              {confirmPassword && !passwordMatch && (
                <p className="mt-1 text-xs text-red-500">两次密码不一致</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading || !canSubmit}
              className="w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? '注册中...' : '注册'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            <span className="text-gray-400">已有账号？</span>{' '}
            <button
              onClick={onSwitchToLogin}
              className="font-medium text-indigo-500 hover:text-indigo-400"
            >
              登录
            </button>
          </div>
        </div>
      </motion.div>

      {/* 注册成功弹窗 */}
      {registered && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* 半透明遮罩 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-black/60"
            onClick={onSwitchToLogin}
          />

          {/* 弹窗卡片 */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 mx-4 w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 shadow-xl dark:border-gray-700 dark:bg-gray-900"
          >
            <div className="text-center">
              <CheckCircle className="mx-auto h-14 w-14 text-emerald-500" />
              <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                注册成功，请登录
              </h2>
              <button
                onClick={onSwitchToLogin}
                className="mt-6 w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-600 active:scale-[0.98]"
              >
                确认
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
