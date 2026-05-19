import { Search, X } from 'lucide-react';

interface SearchBarProps {
  /** 当前搜索值 */
  value: string;
  /** 搜索值变化回调 */
  onChange: (value: string) => void;
  /** 清空搜索回调 */
  onClear: () => void;
}

/**
 * 搜索栏组件 —— 支持关键词搜索任务标题和描述
 */
export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  return (
    <div className="relative">
      {/* 搜索图标 */}
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="搜索任务..."
        className="w-full rounded-lg border border-gray-800 bg-gray-900/50 py-2.5 pl-10 pr-10 text-sm text-gray-200 placeholder-gray-500 outline-none transition-all duration-200 focus:border-indigo-500/50 focus:bg-gray-900 focus:ring-1 focus:ring-indigo-500/20"
      />

      {/* 清空按钮 */}
      {value && (
        <button
          onClick={onClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 transition-colors hover:text-gray-300"
          aria-label="清空搜索"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
