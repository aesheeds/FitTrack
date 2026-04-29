import { useState, useEffect } from 'react';

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const stored = localStorage.getItem('ft_theme') ?? 'dark';
    // Set synchronously so there's no flash on first paint
    document.documentElement.setAttribute('data-theme', stored);
    return stored;
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ft_theme', theme);
  }, [theme]);

  const toggle = () => {
    // Add transition class, switch theme, then remove it so normal hover/animations are unaffected
    document.documentElement.classList.add('theme-transitioning');
    setTheme(t => t === 'dark' ? 'light' : 'dark');
    setTimeout(() => document.documentElement.classList.remove('theme-transitioning'), 400);
  };

  return { theme, toggle };
}
