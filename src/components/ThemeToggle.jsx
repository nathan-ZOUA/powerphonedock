import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/** Bascule Mode Clair / Mode Sombre (écran de connexion + barre de navigation). */
export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useTheme();
  return (
    <button
      type="button"
      onClick={toggle}
      className={`btn btn-secondary h-10 w-10 !p-0 ${className}`}
      aria-label={isDark ? 'Passer en mode clair' : 'Passer en mode sombre'}
      title={isDark ? 'Mode clair' : 'Mode sombre'}
    >
      {isDark ? <Sun className="h-5 w-5" aria-hidden="true" /> : <Moon className="h-5 w-5" aria-hidden="true" />}
    </button>
  );
}
