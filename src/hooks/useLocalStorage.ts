import { useState } from 'react';

export function useLocalStorage<T>(key: string, defaultValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? (JSON.parse(item) as T) : defaultValue;
    } catch {
      return defaultValue;
    }
  });

  const set = (next: T | ((prev: T) => T)) => {
    setValue((prev) => {
      const updated = typeof next === 'function' ? (next as (p: T) => T)(prev) : next;
      localStorage.setItem(key, JSON.stringify(updated));
      return updated;
    });
  };

  return [value, set] as const;
}
