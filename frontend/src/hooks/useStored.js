import { useState } from 'react';

// State remembered in this browser. A damaged saved value falls back to the default.
export function useStored(key, fallback, isValid = () => true) {
  const [value, setValue] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return saved !== null && isValid(saved) ? saved : fallback;
    } catch {
      return fallback;
    }
  });
  const save = (next) => {
    setValue(next);
    localStorage.setItem(key, JSON.stringify(next));
  };
  return [value, save];
}
