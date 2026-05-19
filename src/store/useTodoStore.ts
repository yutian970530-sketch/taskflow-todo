import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Todo, Priority, FilterType } from '../types/todo';

/**
 * 生成唯一 ID
 */
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
};

/**
 * Store 状态类型定义
 */
interface TodoState {
  /** 所有待办事项 */
  todos: Todo[];
  /** 当前筛选类型 */
  filter: FilterType;
  /** 搜索关键词 */
  searchQuery: string;

  /** 添加新的待办事项 */
  addTodo: (title: string, description: string, priority: Priority, dueDate: string | null) => void;
  /** 删除待办事项 */
  deleteTodo: (id: string) => void;
  /** 更新待办事项 */
  updateTodo: (id: string, updates: Partial<Pick<Todo, 'title' | 'description' | 'priority' | 'dueDate'>>) => void;
  /** 切换完成状态 */
  toggleTodo: (id: string) => void;
  /** 设置筛选类型 */
  setFilter: (filter: FilterType) => void;
  /** 设置搜索关键词 */
  setSearchQuery: (query: string) => void;
  /** 获取经过筛选和搜索后的待办事项列表 */
  getFilteredTodos: () => Todo[];
}

/**
 * Zustand Store —— 使用 persist 中间件实现 localStorage 持久化
 */
export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      todos: [],
      filter: 'all',
      searchQuery: '',

      addTodo: (title: string, description: string, priority: Priority, dueDate: string | null) => {
        const now = new Date().toISOString();
        const newTodo: Todo = {
          id: generateId(),
          title,
          description,
          completed: false,
          priority,
          dueDate,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ todos: [newTodo, ...state.todos] }));
      },

      deleteTodo: (id: string) => {
        set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) }));
      },

      updateTodo: (id: string, updates) => {
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id
              ? { ...todo, ...updates, updatedAt: new Date().toISOString() }
              : todo
          ),
        }));
      },

      toggleTodo: (id: string) => {
        set((state) => ({
          todos: state.todos.map((todo) =>
            todo.id === id
              ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() }
              : todo
          ),
        }));
      },

      setFilter: (filter: FilterType) => {
        set({ filter });
      },

      setSearchQuery: (searchQuery: string) => {
        set({ searchQuery });
      },

      getFilteredTodos: () => {
        const { todos, filter, searchQuery } = get();

        // 先按筛选条件过滤
        let filtered = todos;
        if (filter === 'completed') {
          filtered = todos.filter((todo) => todo.completed);
        } else if (filter === 'active') {
          filtered = todos.filter((todo) => !todo.completed);
        }

        // 再按搜索关键词过滤
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim();
          filtered = filtered.filter(
            (todo) =>
              todo.title.toLowerCase().includes(query) ||
              todo.description.toLowerCase().includes(query)
          );
        }

        // 排序：未完成的在前，按创建时间倒序
        return filtered.sort((a, b) => {
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
          }
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });
      },
    }),
    {
      name: 'todo-app-storage',
    }
  )
);
