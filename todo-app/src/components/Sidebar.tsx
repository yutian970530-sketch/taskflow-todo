import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FolderPlus, Hash, Trash2, Edit3, X, Check, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Group } from '../types/todo';

interface SidebarProps {
  groups: Group[];
  selectedGroupId: string | null;
  todoCountByGroup: Record<string, number>;
  totalCount: number;
  onSelectGroup: (groupId: string | null) => void;
  onAddGroup: (name: string) => Promise<void>;
  onDeleteGroup: (id: string) => Promise<void>;
  onUpdateGroup: (id: string, updates: { name?: string }) => Promise<void>;
}

/**
 * 侧边栏 —— 分组管理（类似 Notion 侧边栏）
 */
export function Sidebar({
  groups,
  selectedGroupId,
  todoCountByGroup,
  totalCount,
  onSelectGroup,
  onAddGroup,
  onDeleteGroup,
  onUpdateGroup,
}: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');

  const handleAdd = () => {
    if (newGroupName.trim()) {
      onAddGroup(newGroupName);
      setNewGroupName('');
      setIsAdding(false);
    }
  };

  const handleEdit = (group: Group) => {
    setEditingId(group.id);
    setEditName(group.name);
  };

  const handleSaveEdit = (id: string) => {
    if (editName.trim()) {
      onUpdateGroup(id, { name: editName.trim() });
    }
    setEditingId(null);
  };

  return (
    <motion.aside
      animate={{ width: isCollapsed ? 48 : 220 }}
      transition={{ duration: 0.2, ease: 'easeInOut' }}
      className="relative flex-shrink-0 overflow-hidden border-r border-gray-200 bg-gray-50/50 dark:border-gray-800 dark:bg-gray-950/50"
    >
      {/* 折叠/展开按钮 */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute right-2 top-3 z-10 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-200 dark:hover:bg-gray-800"
      >
        {isCollapsed ? <ChevronRight className="h-3.5 w-3.5" /> : <ChevronLeft className="h-3.5 w-3.5" />}
      </button>

      {/* 侧边栏内容 */}
      <div className={`flex h-full flex-col pt-12 ${isCollapsed ? 'px-2' : 'px-3'}`}>
        {/* 全部任务 */}
        <button
          onClick={() => onSelectGroup(null)}
          className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors mb-1 ${
            selectedGroupId === null
              ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
              : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-900'
          }`}
          title="全部任务"
        >
          <Hash className="h-4 w-4 flex-shrink-0" />
          {!isCollapsed && (
            <span className="flex-1 text-left truncate">全部任务</span>
          )}
          {!isCollapsed && (
            <span className="text-xs text-gray-400">{totalCount}</span>
          )}
        </button>

        {/* 分组标题行 */}
        {!isCollapsed && (
          <div className="mt-3 mb-1 flex items-center justify-between px-2">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">分组</span>
            <button
              onClick={() => setIsAdding(true)}
              className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-200 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
              title="新建分组"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* 分组列表 */}
        <div className="space-y-0.5 overflow-y-auto">
          <AnimatePresence>
            {groups.map((group) => (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="group/item relative"
              >
                {editingId === group.id ? (
                  /* 编辑模式 */
                  <div className="flex items-center gap-1 px-1">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveEdit(group.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      className="flex-1 rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                      autoFocus
                    />
                    <button onClick={() => handleSaveEdit(group.id)} className="p-0.5 text-emerald-500 hover:text-emerald-400">
                      <Check className="h-3 w-3" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="p-0.5 text-gray-400 hover:text-gray-300">
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ) : (
                  /* 查看模式 */
                  <button
                    onClick={() => onSelectGroup(group.id)}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors ${
                      selectedGroupId === group.id
                        ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400'
                        : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-900'
                    }`}
                    title={group.name}
                  >
                    <span
                      className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1 truncate text-left">{group.name}</span>
                        <span className="text-xs text-gray-400">
                          {todoCountByGroup[group.id] || 0}
                        </span>
                        {/* 操作按钮 */}
                        <span className="hidden items-center gap-0.5 group-hover/item:flex">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEdit(group);
                            }}
                            className="rounded p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            <Edit3 className="h-3 w-3" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDeleteGroup(group.id);
                            }}
                            className="rounded p-0.5 text-gray-400 hover:text-red-500"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </span>
                      </>
                    )}
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* 新增分组输入框 */}
        {isAdding && !isCollapsed && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-1 flex items-center gap-1 px-1"
          >
            <FolderPlus className="h-3.5 w-3.5 text-gray-400" />
            <input
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAdd();
                if (e.key === 'Escape') {
                  setIsAdding(false);
                  setNewGroupName('');
                }
              }}
              placeholder="分组名称"
              className="flex-1 rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
              autoFocus
            />
            <button onClick={handleAdd} className="p-0.5 text-indigo-500 hover:text-indigo-400">
              <Check className="h-3 w-3" />
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setNewGroupName('');
              }}
              className="p-0.5 text-gray-400 hover:text-gray-300"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </div>
    </motion.aside>
  );
}
