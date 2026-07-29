import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, LogOut, Key, Shield, LogIn, ChevronDown, Check, UserPlus } from 'lucide-react';

export const UserProfileBadge: React.FC = () => {
  const { user, isAuthenticated, logout, openAuthModal } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => openAuthModal('signin')}
          className="btn-editorial-outline px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
        >
          <LogIn className="w-3.5 h-3.5" />
          <span>Sign In</span>
        </button>

        <button
          onClick={() => openAuthModal('signup')}
          className="btn-editorial px-3 py-1.5 font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span>Sign Up</span>
        </button>
      </div>
    );
  }

  // Generate initials
  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .substring(0, 2)
    : 'U';

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="p-1.5 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white transition-all cursor-pointer flex items-center gap-2.5"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="w-7 h-7 object-cover border border-[#1a1a1a] dark:border-white shrink-0"
          />
        ) : (
          <div className="w-7 h-7 bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] flex items-center justify-center font-mono text-xs font-bold shrink-0">
            {initials}
          </div>
        )}

        <div className="text-left hidden md:block">
          <span className="font-serif-title font-bold text-xs block leading-tight text-[#1a1a1a] dark:text-[#f0f3f6]">
            {user.name}
          </span>
          <span className="font-mono text-[9px] text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 uppercase block">
            {user.role}
          </span>
        </div>

        <ChevronDown className="w-3.5 h-3.5 text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50" />
      </button>

      {isOpen && (
        <div className="origin-top-right absolute right-0 mt-2 w-72 bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] shadow-xl z-50 p-4 space-y-3 font-mono text-xs">
          {/* User Profile Header */}
          <div className="pb-3 border-b border-[#dcdbd8] dark:border-[#282e36] space-y-1">
            <span className="text-[9px] uppercase font-bold text-[#2E7D5B] dark:text-[#3eb382] block">
              Authenticated Session
            </span>
            <strong className="font-serif-title text-base font-bold text-[#1a1a1a] dark:text-white block">
              {user.name}
            </strong>
            <p className="text-[10px] text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 truncate">
              {user.email}
            </p>
          </div>

          {/* Details */}
          <div className="space-y-2 text-[11px]">
            <div className="flex justify-between items-center text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70">
              <span className="uppercase text-[9px]">Tenant ID:</span>
              <strong className="font-bold text-[#1a1a1a] dark:text-white">{user.tenantId}</strong>
            </div>

            <div className="flex justify-between items-center text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70">
              <span className="uppercase text-[9px]">Auth Method:</span>
              <span className="uppercase font-bold text-[#2E7D5B] dark:text-[#3eb382]">
                {user.authProvider} SSO
              </span>
            </div>
          </div>

          {/* SSO Accounts */}
          <div className="pt-2 border-t border-[#dcdbd8] dark:border-[#282e36] space-y-1">
            <span className="text-[9px] uppercase font-bold text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 block">
              Connected Accounts:
            </span>
            <div className="flex gap-2 text-[10px]">
              <span
                className={`px-2 py-0.5 border ${
                  user.ssoConnected.google
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#2E7D5B] border-[#2E7D5B]'
                    : 'opacity-40 border-[#dcdbd8]'
                }`}
              >
                Google
              </span>
              <span
                className={`px-2 py-0.5 border ${
                  user.ssoConnected.github
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#2E7D5B] border-[#2E7D5B]'
                    : 'opacity-40 border-[#dcdbd8]'
                }`}
              >
                GitHub
              </span>
              <span
                className={`px-2 py-0.5 border ${
                  user.ssoConnected.linkedin
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#2E7D5B] border-[#2E7D5B]'
                    : 'opacity-40 border-[#dcdbd8]'
                }`}
              >
                LinkedIn
              </span>
            </div>
          </div>

          {/* Sign Out Action */}
          <div className="pt-2 border-t border-[#dcdbd8] dark:border-[#282e36]">
            <button
              onClick={() => {
                logout();
                setIsOpen(false);
              }}
              className="w-full py-2 bg-red-50 dark:bg-red-950/40 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/50 font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out of Session</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
