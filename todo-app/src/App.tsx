import { useEffect, useState } from 'react';
import { useTodoStore } from './store/useTodoStore';
import { useAuth } from './hooks/useAuth';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterTabs } from './components/FilterTabs';
import { Sidebar } from './components/Sidebar';
import { TodoForm } from './components/TodoForm';
import { TodoList } from './components/TodoList';
import { EmptyState } from './components/EmptyState';
import { Skeleton } from './components/Skeleton';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { ResetPasswordPage } from './components/ResetPasswordPage';
import type { FilterType } from './types/todo';

/**
 * 应用根组件 —— 统一管理认证状态，消除多实例 race condition
 */
export default function App() {
  // 只调用一次 useAuth，全局共享同一个状态实例
  const auth = useAuth();

  const {
    todos,
    groups,
    filter,
    searchQuery,
    selectedGroupId,
    darkMode,
    addTodo,
    deleteTodo,
    updateTodo,
    toggleTodo,
    addAttachment,
    removeAttachment,
    addGroup,
    deleteGroup,
    updateGroup,
    setFilter,
    setSearchQuery,
    setSelectedGroupId,
    toggleDarkMode,
    getFilteredTodos,
    loadUserData,
    clearUserData,
  } = useTodoStore();

  const [isLoading, setIsLoading] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');

  // 用户登录后加载云端数据
  useEffect(() => {
    if (auth.user) {
      setIsLoading(true);
      loadUserData(auth.user.id).then(() => setIsLoading(false));
    } else {
      clearUserData();
      setIsLoading(false);
    }
  }, [auth.user, loadUserData, clearUserData]);

  // 深色模式
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // ====== 未登录：显示认证页面 ======
  if (!auth.user) {
    // 初始加载中
    if (auth.loading) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
            <p className="text-sm text-gray-500">加载中...</p>
          </div>
        </div>
      );
    }

    if (authMode === 'register') {
      return (
        <RegisterPage
          onRegister={auth.signUp}
          onSwitchToLogin={() => { setAuthMode('login'); auth.clearError(); }}
          loading={auth.loading}
          error={auth.error}
        />
      );
    }

    if (authMode === 'reset') {
      return (
        <ResetPasswordPage
          onResetPassword={auth.resetPassword}
          onSwitchToLogin={() => { setAuthMode('login'); auth.clearError(); }}
          loading={auth.loading}
          error={auth.error}
        />
      );
    }

    return (
      <LoginPage
        onLogin={auth.signIn}
        onSwitchToRegister={() => { setAuthMode('register'); auth.clearError(); }}
        onSwitchToReset={() => { setAuthMode('reset'); auth.clearError(); }}
        loading={auth.loading}
        error={auth.error}
      />
    );
  }

  // ====== 已登录：显示主应用 ======
  const counts: Record<FilterType, number> = {
    all: selectedGroupId
      ? todos.filter((t) => t.groupId === selectedGroupId).length
      : todos.length,
    active: selectedGroupId
      ? todos.filter((t) => t.groupId === selectedGroupId && !t.completed).length
      : todos.filter((t) => !t.completed).length,
    completed: selectedGroupId
      ? todos.filter((t) => t.groupId === selectedGroupId && t.completed).length
      : todos.filter((t) => t.completed).length,
  };

  const todoCountByGroup: Record<string, number> = {};
  groups.forEach((g) => {
    todoCountByGroup[g.id] = todos.filter((t) => t.groupId === g.id).length;
  });

  const filteredTodos = getFilteredTodos();

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Sidebar
        groups={groups}
        selectedGroupId={selectedGroupId}
        todoCountByGroup={todoCountByGroup}
        totalCount={todos.length}
        onSelectGroup={setSelectedGroupId}
        onAddGroup={addGroup}
        onDeleteGroup={deleteGroup}
        onUpdateGroup={updateGroup}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-6 py-8">
          <Header
            totalCount={todos.length}
            completedCount={
              selectedGroupId
                ? todos.filter((t) => t.groupId === selectedGroupId && t.completed).length
                : todos.filter((t) => t.completed).length
            }
            darkMode={darkMode}
            onToggleDarkMode={toggleDarkMode}
            user={auth.user}
            onSignOut={auth.signOut}
          />

          <div className="mb-4">
            <SearchBar value={searchQuery} onChange={setSearchQuery} onClear={() => setSearchQuery('')} />
          </div>

          <div className="mb-6">
            <FilterTabs activeFilter={filter} onFilterChange={setFilter} counts={counts} />
          </div>

          <TodoForm onAdd={addTodo} groups={groups} />

          {isLoading ? (
            <Skeleton />
          ) : filteredTodos.length > 0 ? (
            <TodoList
              todos={filteredTodos}
              groups={groups}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onUpdate={updateTodo}
              onAddAttachment={addAttachment}
              onRemoveAttachment={removeAttachment}
            />
          ) : (
            <EmptyState filter={filter} />
          )}
        </div>
      </div>
    </div>
  );
}
