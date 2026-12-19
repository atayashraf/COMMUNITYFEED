import { useEffect, useRef, useState } from 'react';

/**
 * Optimistic like toggle: updates the UI instantly, rolls back on failure.
 * Ignores clicks while a request is in flight so state can't drift.
 */
export function useLike({ initialLiked, initialCount, like, unlike, onSuccess, onError }) {
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const pending = useRef(false);

  const toggle = async () => {
    if (pending.current) return;
    pending.current = true;
    const wasLiked = liked;
    setLiked(!wasLiked);
    setCount(c => c + (wasLiked ? -1 : 1));
    try {
      await (wasLiked ? unlike() : like());
      onSuccess?.();
    } catch (err) {
      setLiked(wasLiked);
      setCount(c => c + (wasLiked ? 1 : -1));
      onError?.(err.message);
    } finally {
      pending.current = false;
    }
  };

  return { liked, count, toggle };
}

/** An error message that clears itself after a few seconds. */
export function useFlashError(ms = 4000) {
  const [error, setError] = useState('');
  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(''), ms);
    return () => clearTimeout(t);
  }, [error, ms]);
  return [error, setError];
}

/** Light/dark theme, persisted; defaults to the OS preference. */
export function useTheme() {
  const [theme, setTheme] = useState(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light',
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#09090b' : '#fafafa');
  }, [theme]);

  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', next);
    setTheme(next);
  };

  return { theme, toggle };
}
