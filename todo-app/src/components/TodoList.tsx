import { AnimatePresence } from 'framer-motion';
import type { Todo, Priority, Group, FileAttachment } from '../types/todo';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  todos: Todo[];
  groups: Group[];
  onToggle: (id: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUpdate: (id: string, updates: { title?: string; description?: string; priority?: Priority; dueDate?: string | null; groupId?: string | null }) => Promise<void>;
  onAddAttachment: (todoId: string, attachment: FileAttachment) => Promise<void>;
  onRemoveAttachment: (todoId: string, attachmentId: string) => Promise<void>;
}

/**
 * 待办事项列表 —— 使用 AnimatePresence 实现退出动画
 */
export function TodoList({ todos, groups, onToggle, onDelete, onUpdate, onAddAttachment, onRemoveAttachment }: TodoListProps) {
  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            groups={groups}
            onToggle={onToggle}
            onDelete={onDelete}
            onUpdate={onUpdate}
            onAddAttachment={onAddAttachment}
            onRemoveAttachment={onRemoveAttachment}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
