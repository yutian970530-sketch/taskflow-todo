import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Todo, Group, Priority, FilterType, FileAttachment } from '../types/todo';

/**
 * Store 状态与操作
 */
interface TodoState {
  // ====== 数据 ======
  todos: Todo[];
  groups: Group[];
  userId: string | null;

  // ====== UI 状态 ======
  filter: FilterType;
  searchQuery: string;
  selectedGroupId: string | null;
  darkMode: boolean;

  // ====== 初始化 / 清理 ======
  loadUserData: (userId: string) => Promise<void>;
  clearUserData: () => void;

  // ====== Todo CRUD ======
  addTodo: (title: string, description: string, priority: Priority, dueDate: string | null, groupId: string | null) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  updateTodo: (id: string, updates: Partial<Pick<Todo, 'title' | 'description' | 'priority' | 'dueDate' | 'groupId' | 'completed'>>) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;

  // ====== 附件操作 ======
  addAttachment: (todoId: string, attachment: FileAttachment) => Promise<void>;
  removeAttachment: (todoId: string, attachmentId: string) => Promise<void>;

  // ====== Group CRUD ======
  addGroup: (name: string) => Promise<void>;
  deleteGroup: (id: string) => Promise<void>;
  updateGroup: (id: string, updates: Partial<Pick<Group, 'name' | 'color'>>) => Promise<void>;

  // ====== UI 操作 ======
  setFilter: (filter: FilterType) => void;
  setSearchQuery: (query: string) => void;
  setSelectedGroupId: (groupId: string | null) => void;
  toggleDarkMode: () => void;

  // ====== 计算 ======
  getFilteredTodos: () => Todo[];
}

/**
 * 将 Supabase 行转换为 Todo 对象
 */
function toTodo(row: Record<string, unknown>): Todo {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    title: row.title as string,
    description: (row.description as string) || '',
    completed: (row.completed as boolean) || false,
    priority: (row.priority as Priority) || 'medium',
    dueDate: row.due_date as string | null,
    groupId: row.group_id as string | null,
    attachments: [],
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

/**
 * 将 Supabase 行转换为 Group 对象
 */
function toGroup(row: Record<string, unknown>): Group {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    name: row.name as string,
    color: row.color as string,
    createdAt: row.created_at as string,
  };
}

/**
 * Zustand Store —— 云同步版
 */
export const useTodoStore = create<TodoState>()((set, get) => ({
  // ====== 初始状态 ======
  todos: [],
  groups: [],
  userId: null,
  filter: 'all',
  searchQuery: '',
  selectedGroupId: null,
  darkMode: true,

  // ====== 加载用户数据 ======
  loadUserData: async (userId: string) => {
    set({ userId });

    // 并行加载 todos、groups、attachments
    const [todosRes, groupsRes, attachmentsRes] = await Promise.all([
      supabase.from('todos').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('groups').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      supabase.from('attachments').select('*').eq('user_id', userId),
    ]);

    if (todosRes.error) console.error('Failed to load todos:', todosRes.error);
    if (groupsRes.error) console.error('Failed to load groups:', groupsRes.error);
    if (attachmentsRes.error) console.error('Failed to load attachments:', attachmentsRes.error);

    const groups = (groupsRes.data || []).map(toGroup);
    const attachments = (attachmentsRes.data || []) as Record<string, unknown>[];

    // 将 attachments 关联到对应的 todo
    const todos = (todosRes.data || []).map((row) => {
      const todo = toTodo(row);
      const todoAttachments = attachments
        .filter((a) => a.todo_id === todo.id)
        .map((a) => ({
          id: a.id as string,
          todoId: a.todo_id as string,
          userId: a.user_id as string,
          fileName: a.file_name as string,
          filePath: a.file_path as string,
          isImage: a.is_image as boolean,
          size: a.size as number,
          mimeType: a.mime_type as string,
          addedAt: a.added_at as string,
        }));
      return { ...todo, attachments: todoAttachments };
    });

    set({ todos, groups });
  },

  // ====== 清理用户数据 ======
  clearUserData: () => {
    set({ todos: [], groups: [], userId: null, filter: 'all', searchQuery: '', selectedGroupId: null });
  },

  // ====== Todo CRUD ======

  addTodo: async (title, description, priority, dueDate, groupId) => {
    const userId = get().userId;
    if (!userId) return;

    const { data, error } = await supabase
      .from('todos')
      .insert({
        user_id: userId,
        title,
        description,
        priority,
        due_date: dueDate,
        group_id: groupId,
      })
      .select()
      .single();

    if (error) { console.error('Failed to add todo:', error); return; }

    const newTodo: Todo = { ...toTodo(data), attachments: [] };
    set((s) => ({ todos: [newTodo, ...s.todos] }));
  },

  deleteTodo: async (id) => {
    const { error } = await supabase.from('todos').delete().eq('id', id);
    if (error) { console.error('Failed to delete todo:', error); return; }
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id) }));
  },

  updateTodo: async (id, updates) => {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.priority !== undefined) dbUpdates.priority = updates.priority;
    if (updates.dueDate !== undefined) dbUpdates.due_date = updates.dueDate;
    if (updates.groupId !== undefined) dbUpdates.group_id = updates.groupId;
    if (updates.completed !== undefined) dbUpdates.completed = updates.completed;
    dbUpdates.updated_at = new Date().toISOString();

    const { error } = await supabase.from('todos').update(dbUpdates).eq('id', id);
    if (error) { console.error('Failed to update todo:', error); return; }

    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  toggleTodo: async (id) => {
    const todo = get().todos.find((t) => t.id === id);
    if (!todo) return;
    const newCompleted = !todo.completed;

    const { error } = await supabase
      .from('todos')
      .update({ completed: newCompleted, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) { console.error('Failed to toggle todo:', error); return; }

    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === id ? { ...t, completed: newCompleted, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  // ====== 附件操作 ======

  addAttachment: async (todoId, attachment) => {
    const userId = get().userId;
    if (!userId) return;

    const { data, error } = await supabase
      .from('attachments')
      .insert({
        todo_id: todoId,
        user_id: userId,
        file_name: attachment.fileName,
        file_path: attachment.filePath,
        is_image: attachment.isImage,
        size: attachment.size,
        mime_type: attachment.mimeType,
      })
      .select()
      .single();

    if (error) { console.error('Failed to add attachment:', error); return; }

    const newAttachment: FileAttachment = {
      id: data.id as string,
      todoId: data.todo_id as string,
      userId: data.user_id as string,
      fileName: data.file_name as string,
      filePath: data.file_path as string,
      isImage: data.is_image as boolean,
      size: data.size as number,
      mimeType: data.mime_type as string,
      addedAt: data.added_at as string,
    };

    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === todoId
          ? { ...t, attachments: [...t.attachments, newAttachment], updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  removeAttachment: async (todoId, attachmentId) => {
    const { error } = await supabase.from('attachments').delete().eq('id', attachmentId);
    if (error) { console.error('Failed to remove attachment:', error); return; }

    set((s) => ({
      todos: s.todos.map((t) =>
        t.id === todoId
          ? { ...t, attachments: t.attachments.filter((a) => a.id !== attachmentId), updatedAt: new Date().toISOString() }
          : t
      ),
    }));
  },

  // ====== Group CRUD ======

  addGroup: async (name) => {
    const userId = get().userId;
    if (!userId) return;

    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#f97316', '#06b6d4'];
    const color = colors[Math.floor(Math.random() * colors.length)];

    const { data, error } = await supabase
      .from('groups')
      .insert({ user_id: userId, name: name.trim(), color })
      .select()
      .single();

    if (error) { console.error('Failed to add group:', error); return; }

    set((s) => ({ groups: [...s.groups, toGroup(data)] }));
  },

  deleteGroup: async (id) => {
    const { error } = await supabase.from('groups').delete().eq('id', id);
    if (error) { console.error('Failed to delete group:', error); return; }

    set((s) => ({
      groups: s.groups.filter((g) => g.id !== id),
      todos: s.todos.map((t) =>
        t.groupId === id ? { ...t, groupId: null, updatedAt: new Date().toISOString() } : t
      ),
    }));
  },

  updateGroup: async (id, updates) => {
    const { error } = await supabase.from('groups').update(updates).eq('id', id);
    if (error) { console.error('Failed to update group:', error); return; }

    set((s) => ({
      groups: s.groups.map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  },

  // ====== UI 操作 ======
  setFilter: (filter) => set({ filter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedGroupId: (selectedGroupId) => set({ selectedGroupId }),
  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),

  // ====== 计算 ======
  getFilteredTodos: () => {
    const { todos, filter, searchQuery, selectedGroupId } = get();
    let filtered = [...todos];

    if (selectedGroupId) {
      filtered = filtered.filter((t) => t.groupId === selectedGroupId);
    }
    if (filter === 'completed') {
      filtered = filtered.filter((t) => t.completed);
    } else if (filter === 'active') {
      filtered = filtered.filter((t) => !t.completed);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
    }

    filtered.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return filtered;
  },
}));
