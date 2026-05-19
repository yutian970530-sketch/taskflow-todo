import { motion } from 'framer-motion';
import type { FilterType } from '../types/todo';

/** 筛选标签配置 */
const tabs: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '未完成' },
  { key: 'completed', label: '已完成' },
];

interface FilterTabsProps {
  /** 当前选中的筛选类型 */
  activeFilter: FilterType;
  /** 筛选切换回调 */
  onFilterChange: (filter: FilterType) => void;
  /** 各分类数量 */
  counts: Record<FilterType, number>;
}

/**
 * 筛选标签栏组件 —— 切换全部 / 未完成 / 已完成视图
 */
export function FilterTabs({ activeFilter, onFilterChange, counts }: FilterTabsProps) {
  return (
    <div className="flex gap-1 rounded-lg bg-gray-900 p-1 ring-1 ring-gray-800">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onFilterChange(tab.key)}
          className="relative flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors"
        >
          {/* 选中状态的背景动画 */}
          {activeFilter === tab.key && (
            <motion.div
              layoutId="filter-tab-bg"
              className="absolute inset-0 rounded-md bg-gray-800"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}

          <span className="relative z-10 flex items-center justify-center gap-1.5">
            <span
              className={
                activeFilter === tab.key ? 'text-white' : 'text-gray-400'
              }
            >
              {tab.label}
            </span>
            {/* 数量徽标 */}
            <span
              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-xs ${
                activeFilter === tab.key
                  ? 'bg-gray-700 text-gray-300'
                  : 'bg-gray-800 text-gray-500'
              }`}
            >
              {counts[tab.key]}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
