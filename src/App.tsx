import { useEffect, useState } from 'react';
import { useTodoStore } from './store/useTodoStore';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterTabs } from './components/FilterTabs';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { EmptyState } from './components/EmptyState';
import { Skeleton } from './components/Skeleton';
import type { FilterType } from './types/todo';

/**
 * 应用根组件 —— 组合所有子组件并管理数据流
 */
export default function App() {
  const {
    todos,
    filter,
    searchQuery,
    addTodo,
    deleteTodo,
    updateTodo,
    toggleTodo,
    setFilter,
    setSearchQuery,
    getFilteredTodos,
  } = useTodoStore();

  // Zustand persist 中间件从 localStorage 恢复数据需要异步时间 —— 使用 loading 状态避免闪屏
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // 短暂延迟确保 Zustand persist hydrate 完成
    const timer = setTimeout(() => setIsLoading(false), 100);
    return () => clearTimeout(timer);
  }, []);

  /** 各筛选类别的任务数量 */
  const counts: Record<FilterType, number> = {
    all: todos.length,
    active: todos.filter((t) => !t.completed).length,
    completed: todos.filter((t) => t.completed).length,
  };

  const filteredTodos = getFilteredTodos();

  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
      {/* 头部：标题 + 统计 */}
      <Header totalCount={todos.length} completedCount={counts.completed} />

      {/* 搜索栏 */}
      <div className="mb-4">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          onClear={() => setSearchQuery('')}
        />
      </div>

      {/* 筛选标签栏 */}
      <div className="mb-6">
        <FilterTabs
          activeFilter={filter}
          onFilterChange={setFilter}
          counts={counts}
        />
      </div>

      {/* 新增任务表单 */}
      <TodoForm onAdd={addTodo} />

      {/* 内容区域 */}
      {isLoading ? (
        <Skeleton />
      ) : filteredTodos.length > 0 ? (
        <TodoList
          todos={filteredTodos}
          onToggle={toggleTodo}
          onDelete={deleteTodo}
          onUpdate={updateTodo}
        />
      ) : (
        <EmptyState filter={filter} />
      )}
    </div>
  );
}
