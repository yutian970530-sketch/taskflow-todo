import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Mail, AlertCircle, ArrowLeft, Send, CheckCircle } from 'lucide-react';

interface ResetPasswordPageProps {
  onResetPassword: (email: string) => Promise<boolean>;
  onSwitchToLogin: () => void;
  loading: boolean;
  error: string | null;
}

/**
 * 密码找回页面
 */
export function ResetPasswordPage({ onResetPassword, onSwitchToLogin, loading, error }: ResetPasswordPageProps) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email) return;
    const success = await onResetPassword(email);
    if (success) setSent(true);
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
            <Send className="h-7 w-7 text-indigo-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">找回密码</h1>
          <p className="mt-1 text-sm text-gray-500">输入邮箱地址接收重置链接</p>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          {sent ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-4"
            >
              <CheckCircle className="mx-auto h-12 w-12 text-emerald-500" />
              <h2 className="mt-3 text-lg font-semibold text-gray-900 dark:text-white">邮件已发送</h2>
              <p className="mt-1 text-sm text-gray-500">请检查你的邮箱并点击重置链接</p>
              <button
                onClick={onSwitchToLogin}
                className="mt-4 flex items-center justify-center gap-1 mx-auto text-sm font-medium text-indigo-500 hover:text-indigo-400"
              >
                <ArrowLeft className="h-4 w-4" />
                返回登录
              </button>
            </motion.div>
          ) : (
            <>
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
                    邮箱地址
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

                <button
                  type="submit"
                  disabled={loading || !email}
                  className="w-full rounded-lg bg-indigo-500 py-2.5 text-sm font-medium text-white transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? '发送中...' : '发送重置邮件'}
                </button>
              </form>

              <div className="mt-4 text-center">
                <button
                  onClick={onSwitchToLogin}
                  className="flex items-center justify-center gap-1 text-sm font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  返回登录
                </button>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
