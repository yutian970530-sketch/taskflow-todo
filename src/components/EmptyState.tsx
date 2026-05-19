import { ClipboardList, CheckCircle2, ListTodo } from 'lucide-react';
import type { FilterType } from '../types/todo';

/** 不同筛选状态对应的配置 */
const emptyConfig: Record<FilterType, { icon: React.ReactNode; title: string; description: string }> = {
  all: {
    icon: <ClipboardList className="h-12 w-12 text-gray-600" />,
    title: '还没有待办事项',
    description: '点击上方表单添加你的第一个任务吧',
  },
  completed: {
    icon: <CheckCircle2 className="h-12 w-12 text-gray-600" />,
    title: '没有已完成的任务',
    description: '完成任务后它们会出现在这里',
  },
  active: {
    icon: <ListTodo className="h-12 w-12 text-gray-600" />,
    title: '没有未完成的任务',
    description: '太棒了！所有任务都已完成',
  },
};

interface EmptyStateProps {
  /** 当前筛选类型，决定展示不同的空状态文案 */
  filter: FilterType;
}

/**
 * 空状态组件 —— 当没有匹配的待办事项时展示引导提示
 */
export function EmptyState({ filter }: EmptyStateProps) {
  const config = emptyConfig[filter];

  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="mb-4 rounded-full bg-gray-900 p-4 ring-1 ring-gray-800">
        {config.icon}
      </div>
      <h3 className="text-lg font-medium text-gray-300">{config.title}</h3>
      <p className="mt-1 text-sm text-gray-500">{config.description}</p>
    </div>
  );
}
