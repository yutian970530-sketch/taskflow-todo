import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Edit3, Save, X, Flag, Calendar } from 'lucide-react';
import type { Todo, Priority } from '../types/todo';

/**
 * 优先级配置映射表
 */
const priorityConfig: Record<Priority, { label: string; dotColor: string; textColor: string }> = {
  high: { label: '高', dotColor: 'bg-rose-500', textColor: 'text-rose-400' },
  medium: { label: '中', dotColor: 'bg-amber-500', textColor: 'text-amber-400' },
  low: { label: '低', dotColor: 'bg-emerald-500', textColor: 'text-emerald-400' },
};

interface TodoItemProps {
  /** 待办事项数据 */
  todo: Todo;
  /** 切换完成状态回调 */
  onToggle: (id: string) => void;
  /** 删除回调 */
  onDelete: (id: string) => void;
  /** 更新回调 */
  onUpdate: (id: string, updates: { title?: string; description?: string; priority?: Priority; dueDate?: string | null }) => void;
}

/**
 * 格式化日期为友好的显示文本
 */
function formatDueDate(dateStr: string | null): { text: string; isOverdue: boolean } {
  if (!dateStr) return { text: '', isOverdue: false };

  const due = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);

  const diff = due.getTime() - today.getTime();
  const days = Math.round(diff / (1000 * 60 * 60 * 24));

  if (days < 0) return { text: '已过期', isOverdue: true };
  if (days === 0) return { text: '今天截止', isOverdue: false };
  if (days === 1) return { text: '明天截止', isOverdue: false };

  return {
    text: dateStr,
    isOverdue: false,
  };
}

/**
 * 单个待办事项卡片组件 —— 支持查看、编辑、切换完成状态和删除
 */
export function TodoItem({ todo, onToggle, onDelete, onUpdate }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description);

  const priority = priorityConfig[todo.priority];
  const dueDate = formatDueDate(todo.dueDate);

  /** 保存编辑 */
  const handleSave = () => {
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;

    onUpdate(todo.id, {
      title: trimmedTitle,
      description: editDescription.trim(),
    });
    setIsEditing(false);
  };

  /** 取消编辑 */
  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description);
    setIsEditing(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-xl border bg-gray-900/50 p-4 transition-all duration-200 hover:border-gray-700/50 hover:bg-gray-900/80 ${
        todo.completed ? 'border-gray-800/50 opacity-60' : 'border-gray-800'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 自定义复选框 */}
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="todo-checkbox mt-0.5"
          aria-label={todo.completed ? '标记为未完成' : '标记为已完成'}
        />

        {/* 内容区域 */}
        <div className="flex-1 min-w-0">
          {isEditing ? (
            /* 编辑模式 */
            <div className="space-y-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-700 bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20"
                autoFocus
              />
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="描述（可选）..."
                className="w-full rounded-lg border border-gray-800 bg-gray-800/50 px-3 py-1.5 text-sm text-gray-400 outline-none placeholder:text-gray-600 focus:border-gray-700"
              />
            </div>
          ) : (
            /* 查看模式 */
            <>
              <h3
                className={`text-sm font-medium transition-all ${
                  todo.completed ? 'text-gray-500 line-through' : 'text-gray-200'
                }`}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p className="mt-1 text-xs text-gray-500 line-clamp-2">{todo.description}</p>
              )}

              {/* 元信息：优先级 + 截止日期 */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {/* 优先级标签 */}
                <span className={`inline-flex items-center gap-1 text-xs ${priority.textColor}`}>
                  <Flag className="h-3 w-3" />
                  {priority.label}
                </span>

                {/* 截止日期 */}
                {dueDate.text && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs ${
                      dueDate.isOverdue ? 'text-rose-400' : 'text-gray-500'
                    }`}
                  >
                    <Calendar className="h-3 w-3" />
                    {dueDate.text}
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        {/* 操作按钮组 */}
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="rounded-lg p-1.5 text-emerald-400 transition-colors hover:bg-emerald-500/10"
                aria-label="保存"
              >
                <Save className="h-4 w-4" />
              </button>
              <button
                onClick={handleCancel}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-800"
                aria-label="取消"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-800 hover:text-gray-300"
                aria-label="编辑"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(todo.id)}
                className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                aria-label="删除"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
}
