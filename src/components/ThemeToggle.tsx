import React, { useState, useRef, useEffect } from 'react';
import { useTheme, ThemeMode } from '../context/ThemeContext';
import { Sun, Moon, Monitor, Check } from 'lucide-react';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { themeMode, actualTheme, setThemeMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const themeIcons: Record<ThemeMode, React.ReactNode> = {
    light: <Sun className="w-4 h-4 text-amber-500" />,
    dark: <Moon className="w-4 h-4 text-indigo-400" />,
    system: <Monitor className="w-4 h-4 text-[#1a1a1a] dark:text-[#f0f3f6]" />,
  };

  const options: { mode: ThemeMode; label: string; icon: React.ReactNode }[] = [
    { mode: 'light', label: 'Light Theme', icon: <Sun className="w-4 h-4 text-amber-500" /> },
    { mode: 'dark', label: 'Dark Theme', icon: <Moon className="w-4 h-4 text-indigo-400" /> },
    { mode: 'system', label: 'System Theme', icon: <Monitor className="w-4 h-4 text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60" /> },
  ];

  return (
    <div className={`relative inline-block text-left ${className}`} ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white transition-all cursor-pointer flex items-center gap-2 font-mono text-xs font-bold text-[#1a1a1a] dark:text-[#f0f3f6]"
        title={`Current theme: ${themeMode} (${actualTheme})`}
      >
        {themeIcons[themeMode]}
        <span className="capitalize hidden sm:inline">{themeMode} Mode</span>
      </button>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-44 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] shadow-xl z-50 p-1 space-y-0.5 font-mono text-xs">
          <div className="px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-wider text-[#1a1a1a]/40 dark:text-[#f0f3f6]/40 border-b border-[#dcdbd8] dark:border-[#282e36] mb-1">
            Color Conversion
          </div>

          {options.map((opt) => (
            <button
              key={opt.mode}
              onClick={() => {
                setThemeMode(opt.mode);
                setIsOpen(false);
              }}
              className={`w-full text-left px-2.5 py-2 flex items-center justify-between hover:bg-[#f8f7f4] dark:hover:bg-[#1f242d] transition-colors cursor-pointer ${
                themeMode === opt.mode
                  ? 'font-bold text-[#1a1a1a] dark:text-white bg-[#f8f7f4] dark:bg-[#1f242d]'
                  : 'text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70'
              }`}
            >
              <div className="flex items-center gap-2">
                {opt.icon}
                <span>{opt.label}</span>
              </div>
              {themeMode === opt.mode && <Check className="w-3.5 h-3.5 text-[#2E7D5B] dark:text-[#3eb382]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
