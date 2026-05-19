import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2, Edit3, Save, X, Flag, Calendar, Folder } from 'lucide-react';
import type { Todo, Priority, Group, FileAttachment } from '../types/todo';
import { FileUpload } from './FileUpload';

/**
 * 优先级配置
 */
const priorityConfig: Record<Priority, { label: string; color: string; textColor: string }> = {
  high: { label: '高', color: 'bg-rose-500', textColor: 'text-rose-600 dark:text-rose-400' },
  medium: { label: '中', color: 'bg-amber-500', textColor: 'text-amber-600 dark:text-amber-400' },
  low: { label: '低', color: 'bg-emerald-500', textColor: 'text-emerald-600 dark:text-emerald-400' },
};

/**
 * 格式化截止日期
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
  return { text: dateStr, isOverdue: false };
}

interface TodoItemProps {
  todo: Todo;
  groups: Group[];
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: { title?: string; description?: string; priority?: Priority; dueDate?: string | null; groupId?: string | null }) => Promise<void>;
  onAddAttachment: (todoId: string, attachment: FileAttachment) => Promise<void>;
  onRemoveAttachment: (todoId: string, attachmentId: string) => Promise<void>;
}

/**
 * 单个待办事项卡片
 */
export function TodoItem({ todo, groups, onToggle, onDelete, onUpdate, onAddAttachment, onRemoveAttachment }: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(todo.title);
  const [editDescription, setEditDescription] = useState(todo.description);
  const [editPriority, setEditPriority] = useState(todo.priority);
  const [editDueDate, setEditDueDate] = useState(todo.dueDate || '');
  const [editGroupId, setEditGroupId] = useState(todo.groupId || '');

  const priority = priorityConfig[todo.priority];
  const dueDate = formatDueDate(todo.dueDate);
  const group = groups.find((g) => g.id === todo.groupId);

  const handleSave = () => {
    const trimmedTitle = editTitle.trim();
    if (!trimmedTitle) return;

    onUpdate(todo.id, {
      title: trimmedTitle,
      description: editDescription.trim(),
      priority: editPriority,
      dueDate: editDueDate || null,
      groupId: editGroupId || null,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditTitle(todo.title);
    setEditDescription(todo.description);
    setEditPriority(todo.priority);
    setEditDueDate(todo.dueDate || '');
    setEditGroupId(todo.groupId || '');
    setIsEditing(false);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20, height: 0 }}
      transition={{ duration: 0.2 }}
      className={`group rounded-xl border bg-white p-4 transition-all duration-200 hover:shadow-sm dark:bg-gray-900/50 ${
        todo.completed
          ? 'border-gray-100 opacity-60 dark:border-gray-800/50'
          : 'border-gray-200 hover:border-gray-300 dark:border-gray-800 dark:hover:border-gray-700/50'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* 复选框 */}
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
            /* ====== 编辑模式 ====== */
            <div className="space-y-2">
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                autoFocus
              />
              <input
                type="text"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                placeholder="描述（可选）..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-500 outline-none placeholder:text-gray-400 focus:border-gray-300 dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-400 dark:placeholder:text-gray-600"
              />
              <div className="flex flex-wrap gap-2">
                {/* 优先级选择 */}
                <select
                  value={editPriority}
                  onChange={(e) => setEditPriority(e.target.value as Priority)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-600 outline-none dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-300"
                >
                  <option value="high">高优先级</option>
                  <option value="medium">中优先级</option>
                  <option value="low">低优先级</option>
                </select>
                {/* 分组选择 */}
                {groups.length > 0 && (
                  <select
                    value={editGroupId}
                    onChange={(e) => setEditGroupId(e.target.value)}
                    className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-600 outline-none dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-300"
                  >
                    <option value="">无分组</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>{g.name}</option>
                    ))}
                  </select>
                )}
                {/* 截止日期 */}
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="rounded-lg border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-600 outline-none dark:border-gray-800 dark:bg-gray-800/50 dark:text-gray-300"
                />
              </div>
            </div>
          ) : (
            /* ====== 查看模式 ====== */
            <>
              <h3
                className={`text-sm font-medium transition-all ${
                  todo.completed
                    ? 'text-gray-400 line-through dark:text-gray-500'
                    : 'text-gray-800 dark:text-gray-200'
                }`}
              >
                {todo.title}
              </h3>
              {todo.description && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-500 line-clamp-2">{todo.description}</p>
              )}

              {/* 标签行 */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {/* 优先级 */}
                <span className={`inline-flex items-center gap-1 text-xs ${priority.textColor}`}>
                  <Flag className="h-3 w-3" />
                  {priority.label}
                </span>

                {/* 分组 */}
                {group && (
                  <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                    <Folder className="h-3 w-3" />
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    {group.name}
                  </span>
                )}

                {/* 截止日期 */}
                {dueDate.text && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs ${
                      dueDate.isOverdue ? 'text-rose-500' : 'text-gray-500'
                    }`}
                  >
                    <Calendar className="h-3 w-3" />
                    {dueDate.text}
                  </span>
                )}
              </div>

              {/* 附件预览：显示图片缩略图 */}
              {todo.attachments.filter((a) => a.isImage && a.publicUrl).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {todo.attachments
                    .filter((a) => a.isImage && a.publicUrl)
                    .map((file) => (
                      <div
                        key={file.id}
                        className="group/img relative h-16 w-16 overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700"
                      >
                        <img
                          src={file.publicUrl}
                          alt={file.fileName}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                </div>
              )}

              {/* 非图片附件列表 */}
              {todo.attachments.filter((a) => !a.isImage).length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {todo.attachments
                    .filter((a) => !a.isImage)
                    .map((file) => (
                      <span
                        key={file.id}
                        className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs text-gray-500 dark:border-gray-700 dark:bg-gray-800/50 dark:text-gray-400"
                      >
                        {file.fileName}
                      </span>
                    ))}
                </div>
              )}
            </>
          )}
        </div>

        {/* 操作按钮 */}
        <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="rounded-lg p-1.5 text-emerald-500 transition-colors hover:bg-emerald-50 dark:hover:bg-emerald-500/10"
                aria-label="保存"
              >
                <Save className="h-4 w-4" />
              </button>
              <button
                onClick={handleCancel}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
                aria-label="取消"
              >
                <X className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                aria-label="编辑"
              >
                <Edit3 className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(todo.id)}
                className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                aria-label="删除"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 附件上传区域（始终可见） */}
      {!isEditing && (
        <div className="ml-8">
          <FileUpload
            todoId={todo.id}
            attachments={todo.attachments}
            onAdd={(attachment) => onAddAttachment(todo.id, attachment)}
            onRemove={(attachmentId) => onRemoveAttachment(todo.id, attachmentId)}
          />
        </div>
      )}
    </motion.div>
  );
}
