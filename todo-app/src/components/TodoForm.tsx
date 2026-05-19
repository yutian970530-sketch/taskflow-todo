import { useState } from 'react';
import { Plus, Flag, Folder } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Priority, Group } from '../types/todo';

const priorityOptions: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: '高优先级', color: 'bg-rose-500' },
  { value: 'medium', label: '中优先级', color: 'bg-amber-500' },
  { value: 'low', label: '低优先级', color: 'bg-emerald-500' },
];

interface TodoFormProps {
  onAdd: (title: string, description: string, priority: Priority, dueDate: string | null, groupId: string | null) => Promise<void>;
  groups: Group[];
}

/**
 * 新增任务表单
 */
export function TodoForm({ onAdd, groups }: TodoFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [groupId, setGroupId] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return;

    onAdd(trimmedTitle, description.trim(), priority, dueDate || null, groupId);

    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setGroupId(null);
    setIsExpanded(false);
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      layout
      className="mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white transition-colors hover:border-gray-300 dark:border-gray-800 dark:bg-gray-900/50 dark:hover:border-gray-700/50"
    >
      <div className="p-4">
        {/* 标题输入行 */}
        <div className="flex items-center gap-3">
          <div className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md bg-gray-100 dark:bg-gray-800">
            <Plus className="h-3 w-3 text-gray-400" />
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onFocus={() => setIsExpanded(true)}
            placeholder="添加新的待办事项..."
            className="flex-1 bg-transparent text-sm text-gray-700 outline-none placeholder:text-gray-400 dark:text-gray-200 dark:placeholder:text-gray-500"
          />
          <button
            type="submit"
            disabled={!title.trim()}
            className="rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-medium text-white transition-all hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-40"
          >
            添加
          </button>
        </div>

        {/* 展开的额外选项 */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-4 space-y-3 border-t border-gray-100 pt-4 dark:border-gray-800/50"
            >
              {/* 描述 */}
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="添加描述（可选）..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none placeholder:text-gray-400 focus:border-gray-300 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-200 dark:placeholder:text-gray-500 dark:focus:border-gray-700"
              />

              <div className="flex flex-col gap-3 sm:flex-row">
                {/* 优先级选择器 */}
                <div className="flex flex-1 items-center gap-2">
                  <Flag className="h-4 w-4 text-gray-400" />
                  <div className="flex gap-1">
                    {priorityOptions.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setPriority(opt.value)}
                        className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-all ${
                          priority === opt.value
                            ? 'bg-gray-100 text-gray-700 ring-1 ring-gray-300 dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-700'
                            : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${opt.color}`} />
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 分组选择器 */}
                {groups.length > 0 && (
                  <div className="flex items-center gap-2">
                    <Folder className="h-4 w-4 text-gray-400" />
                    <select
                      value={groupId || ''}
                      onChange={(e) => setGroupId(e.target.value || null)}
                      className="rounded-lg border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-700 outline-none focus:border-gray-300 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-200 dark:focus:border-gray-700"
                    >
                      <option value="">无分组</option>
                      {groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* 截止日期 */}
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none focus:border-gray-300 dark:border-gray-800 dark:bg-gray-900/50 dark:text-gray-200 dark:focus:border-gray-700"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.form>
  );
}
