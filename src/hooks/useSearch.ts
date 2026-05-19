import { useState, useCallback } from 'react';

/**
 * 搜索 Hook —— 提供带防抖的搜索功能
 * @param onSearch 搜索回调函数
 * @param delay 防抖延迟（毫秒）
 */
export function useSearch(onSearch: (query: string) => void, delay = 200) {
  const [value, setValue] = useState('');

  /** 手动更新搜索值并立即触发搜索 */
  const handleChange = useCallback(
    (newValue: string) => {
      setValue(newValue);
      // 使用防抖延迟执行搜索
      const timer = setTimeout(() => {
        onSearch(newValue);
      }, delay);
      return () => clearTimeout(timer);
    },
    [onSearch, delay]
  );

  /** 清空搜索 */
  const clearSearch = useCallback(() => {
    setValue('');
    onSearch('');
  }, [onSearch]);

  return { searchValue: value, handleChange, clearSearch };
}
