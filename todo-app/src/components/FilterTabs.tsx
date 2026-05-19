import { motion } from 'framer-motion';
import type { FilterType } from '../types/todo';

const tabs: { key: FilterType; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'active', label: '未完成' },
  { key: 'completed', label: '已完成' },
];

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  counts: Record<FilterType, number>;
}

/**
 * 筛选标签栏
 */
export function FilterTabs({ activeFilter, onFilterChange, counts }: FilterTabsProps) {
  return (
    <div className="flex gap-1 rounded-lg border border-gray-200 bg-gray-100 p-1 dark:border-gray-800 dark:bg-gray-900">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onFilterChange(tab.key)}
          className="relative flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors"
        >
          {activeFilter === tab.key && (
            <motion.div
              layoutId="filter-tab-bg"
              className="absolute inset-0 rounded-md bg-white shadow-sm dark:bg-gray-800"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}

          <span className="relative z-10 flex items-center justify-center gap-1.5">
            <span className={activeFilter === tab.key ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}>
              {tab.label}
            </span>
            <span
              className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-xs ${
                activeFilter === tab.key
                  ? 'bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300'
                  : 'bg-gray-200 text-gray-500 dark:bg-gray-800 dark:text-gray-500'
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
