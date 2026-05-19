import { useState } from 'react';
import { Plus, Flag } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Priority } from '../types/todo';

/** 优先级选项配置 */
const priorityOptions: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: '高', color: 'bg-rose-500' },
  { value: 'medium', label: '中', color: 'bg-amber-500' },
  { value: 'low', label: '低', color: 'bg-emerald-500' },
];

interface TodoFormProps {
  /** 添加任务回调 */
  onAdd: (title: string, description: string, priority: Priority, dueDate: string | null) => void;
}

/**
 * 新增任务表单组件 —— 支持标题、描述、优先级和截止日期
 */
export function TodoForm({ onAdd }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [isExpanded, setIsExpanded] = useState(false);

  /** 表单提交处理 */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAdd(trimmedTitle, description.trim(), priority, dueDate || null);

    // 重置表单
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setIsExpanded(false);
  };

  /** 处理输入框聚焦 —— 展开表单显示更多选项 */
  const handleFocus = () => {
    setIsExpanded(true);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="mb-6 overflow-hidden rounded-xl border border-gray-800 bg-gray-900/50 transition-colors hover:border-gray-700/50"
      layout
    >
      <div className="p-4">
        {/* 标题输入行 */}
        <div className="flex items-center gap-3">
          <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md bg-gray-800">
            <Plus className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={handleFocus}
            placeholder="添加新的待办事项..."
            className="flex-1 bg-transparent text-sm text-gray-200 outline-none placeholder:text-gray-500"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            添加
          </button>
        </div>

        {/* 展开的额外选项 */}
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-4 space-y-3 border-t border-gray-800/50 pt-4"
          >
            {/* 描述输入 */}
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="添加描述（可选）..."
              className="w-full rounded-lg border border-gray-800 bg-gray-900/50 px-3 py-2 text-sm text-gray-200 outline-none placeholder:text-gray-500 focus:border-gray-700"
            />

            {/* 优先级和截止日期行 */}
            <div className="flex flex-col gap-3 sm:flex-row">
              {/* 优先级选择器 */}
              <div className="flex flex-1 items-center gap-2">
                <Flag className="h-4 w-4 text-gray-500" />
                <div className="flex gap-1">
                  {priorityOptions.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setPriority(option.value)}
                      className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                        priority === option.value
                          ? 'bg-gray-800 text-gray-200 ring-1 ring-gray-700'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${option.color}`} />
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 截止日期选择器 */}
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-lg border border-gray-800 bg-gray-900/50 px-3 py-2 text-xs text-gray-200 outline-none focus:border-gray-700"
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.form>
  );
}
