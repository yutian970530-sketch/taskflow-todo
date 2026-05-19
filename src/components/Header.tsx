import { CheckCheck } from 'lucide-react';

interface HeaderProps {
  /** 全部任务数量 */
  totalCount: number;
  /** 已完成任务数量 */
  completedCount: number;
}

/**
 * 应用头部组件 —— 显示应用标题和任务统计信息
 */
export function Header({ totalCount, completedCount }: HeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex items-center gap-3">
        {/* 应用图标 */}
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/10 ring-1 ring-indigo-500/20">
          <CheckCheck className="h-5 w-5 text-indigo-400" />
        </div>
        {/* 标题 */}
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Todo List</h1>
          <p className="text-sm text-gray-500">
            {totalCount === 0
              ? '开始规划你的任务吧'
              : `${completedCount} / ${totalCount} 已完成`}
          </p>
        </div>
      </div>
    </header>
  );
}
