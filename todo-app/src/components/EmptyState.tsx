import { ClipboardList, CheckCircle2, ListTodo } from 'lucide-react';
import type { FilterType } from '../types/todo';

/**
 * 空状态配置
 */
const emptyConfig: Record<FilterType, { icon: React.ReactNode; title: string; description: string }> = {
  all: {
    icon: <ClipboardList className="h-12 w-12" />,
    title: '还没有待办事项',
    description: '在上方表单中添加你的第一个任务',
  },
  completed: {
    icon: <CheckCircle2 className="h-12 w-12" />,
    title: '没有已完成的任务',
    description: '完成任务后它们会显示在这里',
  },
  active: {
    icon: <ListTodo className="h-12 w-12" />,
    title: '没有未完成的任务',
    description: '太棒了，所有任务都已完成',
  },
};

interface EmptyStateProps {
  filter: FilterType;
}

/**
 * 空状态组件
 */
export function EmptyState({ filter }: EmptyStateProps) {
  const config = emptyConfig[filter];

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 rounded-full border border-gray-200 bg-gray-50 p-4 dark:border-gray-800 dark:bg-gray-900 text-gray-400 dark:text-gray-600">
        {config.icon}
      </div>
      <h3 className="text-lg font-medium text-gray-600 dark:text-gray-300">{config.title}</h3>
      <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">{config.description}</p>
    </div>
  );
}
