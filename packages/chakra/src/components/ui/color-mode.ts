import { useState, useEffect } from 'react';

function isDarkMode(): boolean {
  if (typeof document === 'undefined') return false;
  const cls = document.documentElement.classList;
  const attr = document.documentElement.getAttribute('data-theme');
  if (cls.contains('dark') || attr === 'dark') return true;
  if (cls.contains('light') || attr === 'light') return false;
  return (
    (typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches) ??
    false
  );
}

export function useColorModeValue<T>(lightValue: T, darkValue: T): T {
  const [isDark, setIsDark] = useState(() => isDarkMode());

  useEffect(() => {
    const update = () => setIsDark(isDarkMode());
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener('change', update);
    return () => {
      observer.disconnect();
      mq?.removeEventListener('change', update);
    };
  }, []);

  return isDark ? darkValue : lightValue;
}
