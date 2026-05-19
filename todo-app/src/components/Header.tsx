import { CheckCheck } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';
import type { User } from '@supabase/supabase-js';

interface HeaderProps {
  totalCount: number;
  completedCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  user: User | null;
  onSignOut: () => void;
}

/**
 * 应用头部 —— 标题、统计、用户菜单、深色模式切换
 */
export function Header({ totalCount, completedCount, darkMode, onToggleDarkMode, user, onSignOut }: HeaderProps) {
  return (
    <header className="mb-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 ring-1 ring-indigo-500/20">
          <CheckCheck className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">TaskFlow</h1>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            {totalCount === 0
              ? '开始规划你的任务吧'
              : `${completedCount} / ${totalCount} 已完成`}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ThemeToggle darkMode={darkMode} onToggle={onToggleDarkMode} />
        {user ? (
          <UserMenu user={user} onSignOut={onSignOut} />
        ) : (
          <span className="text-xs text-gray-400">未登录</span>
        )}
      </div>
    </header>
  );
}
