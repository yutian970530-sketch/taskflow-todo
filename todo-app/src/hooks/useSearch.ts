import { useState, useCallback } from 'react';

/**
 * 搜索 Hook —— 提供本地搜索状态管理
 */
export function useSearch(onSearch: (query: string) => void) {
  const [value, setValue] = useState('');

  const handleChange = useCallback(
    (newValue: string) => {
      setValue(newValue);
      onSearch(newValue);
    },
    [onSearch]
  );

  const clearSearch = useCallback(() => {
    setValue('');
    onSearch('');
  }, [onSearch]);

  return { searchValue: value, handleChange, clearSearch };
}
