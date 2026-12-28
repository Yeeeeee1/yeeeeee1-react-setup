import { useTheme } from './ThemeContext';

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button type="button" onClick={toggleTheme} aria-label="Toggle theme">
      {theme === 'light' ? 'Dark theme' : 'Light theme'}
    </button>
  );
}
