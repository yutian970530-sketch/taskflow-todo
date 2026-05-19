import { AnimatePresence } from 'framer-motion';
import type { Todo, Priority } from '../types/todo';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  /** 待渲染的待办事项列表 */
  todos: Todo[];
  /** 切换完成状态回调 */
  onToggle: (id: string) => void;
  /** 删除回调 */
  onDelete: (id: string) => void;
  /** 更新回调 */
  onUpdate: (id: string, updates: { title?: string; description?: string; priority?: Priority; dueDate?: string | null }) => void;
}

/**
 * 待办事项列表组件 —— 使用 AnimatePresence 实现退出动画
 */
export function TodoList({ todos, onToggle, onDelete, onUpdate }: TodoListProps) {
  return (
    <div className="space-y-2">
      <AnimatePresence mode="popLayout">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={onToggle}
            onDelete={onDelete}
            onUpdate={onUpdate}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
