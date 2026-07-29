import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QelomaLogo } from './QelomaLogo';
import {
  X,
  Mail,
  Lock,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalInitialMode,
    loginWithEmail,
    signupWithEmail,
    loginWithSSO,
    isLoading,
  } = useAuth();

  const [mode, setMode] = useState<'signin' | 'signup'>(authModalInitialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setMode(authModalInitialMode);
    setError(null);
    setSuccessMessage(null);
  }, [authModalInitialMode, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    try {
      if (mode === 'signup') {
        if (!name.trim()) {
          setError('Please provide your full name.');
          return;
        }
        await signupWithEmail(name, email, password);
        setSuccessMessage('Account created successfully! Welcome to Qeloma.');
      } else {
        await loginWithEmail(email, password);
        setSuccessMessage('Successfully authenticated! Synchronizing workspace session...');
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error. Please try again.');
    }
  };

  const handleSSO = async (provider: 'google' | 'github' | 'linkedin') => {
    setError(null);
    try {
      await loginWithSSO(provider);
      setSuccessMessage(`Authenticated with ${provider.toUpperCase()} SSO! Loading session...`);
    } catch (err: any) {
      setError(`Failed to authenticate with ${provider}.`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div className="qv-card bg-white dark:bg-[#161a22] border border-[#dcdbd8] dark:border-[#282e36] w-full max-w-md p-6 sm:p-8 space-y-6 shadow-2xl relative overflow-hidden text-[#1a1a1a] dark:text-[#f0f3f6]">
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          className="absolute top-4 right-4 p-1 text-[#1a1a1a]/50 dark:text-white/50 hover:text-[#1a1a1a] dark:hover:text-white cursor-pointer transition-colors"
          aria-label="Close authentication modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Header */}
        <div className="space-y-3 text-center sm:text-left">
          <QelomaLogo appName="Master" size="md" showTagline />

          <div className="pt-2">
            <h2 className="font-serif-title text-2xl sm:text-3xl font-bold tracking-tight">
              {mode === 'signin' ? 'Welcome Back to Qeloma' : 'Join the Qeloma Platform'}
            </h2>
            <p className="font-mono text-xs text-[#1a1a1a]/60 dark:text-[#f0f3f6]/60 mt-1 uppercase tracking-wider">
              {mode === 'signin'
                ? 'Sign in to access your reasoning receipts & policies'
                : 'Streamlined account creation for modern AI engineering teams'}
            </p>
          </div>
        </div>

        {/* Tab Switcher: Sign In vs Sign Up */}
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#f8f7f4] dark:bg-[#0d0f12] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs font-bold uppercase">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
            }}
            className={`py-2 text-center transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] shadow-xs'
                : 'text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 hover:text-[#1a1a1a] dark:hover:text-white'
            }`}
          >
            Sign In
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`py-2 text-center transition-all cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#1a1a1a] dark:bg-[#f0f3f6] text-white dark:text-[#1a1a1a] shadow-xs'
                : 'text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 hover:text-[#1a1a1a] dark:hover:text-white'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* SSO OAuth Quick Buttons */}
        <div className="space-y-2.5">
          {/* Google SSO */}
          <button
            type="button"
            disabled={isLoading}
            onClick={() => handleSSO('google')}
            className="w-full p-3 bg-white dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white text-[#1a1a1a] dark:text-white font-mono text-xs font-bold uppercase tracking-wider transition-all hover:scale-[1.01] hover:shadow-md flex items-center justify-center gap-3 cursor-pointer group"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* GitHub & LinkedIn Row */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSSO('github')}
              className="p-2.5 bg-white dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] hover:border-[#1a1a1a] dark:hover:border-white text-[#1a1a1a] dark:text-white font-mono text-[11px] font-bold uppercase transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>GitHub</span>
            </button>

            <button
              type="button"
              disabled={isLoading}
              onClick={() => handleSSO('linkedin')}
              className="p-2.5 bg-white dark:bg-[#1f242d] border border-[#dcdbd8] dark:border-[#282e36] hover:border-blue-600 text-[#1a1a1a] dark:text-white font-mono text-[11px] font-bold uppercase transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4 fill-[#0A66C2]" viewBox="0 0 24 24">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
              </svg>
              <span>LinkedIn</span>
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="w-full border-t border-[#dcdbd8] dark:border-[#282e36]"></div>
          <span className="absolute px-3 bg-white dark:bg-[#161a22] font-mono text-[10px] text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50 uppercase">
            or continue with email
          </span>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1">
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-[#1a1a1a]/40 dark:text-[#f0f3f6]/40" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Elena Rostova"
                  className="w-full pl-9 pr-3 py-2.5 bg-[#f8f7f4] dark:bg-[#0d0f12] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block">
              Work Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-[#1a1a1a]/40 dark:text-[#f0f3f6]/40" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="elena.rostova@qeloma.ai"
                className="w-full pl-9 pr-3 py-2.5 bg-[#f8f7f4] dark:bg-[#0d0f12] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="font-mono text-[10px] uppercase font-bold text-[#1a1a1a]/70 dark:text-[#f0f3f6]/70 block">
                Password
              </label>
              {mode === 'signin' && (
                <a
                  href="#forgot"
                  onClick={(e) => {
                    e.preventDefault();
                    alert('Password reset link sent to your work email.');
                  }}
                  className="font-mono text-[10px] text-[#2E7D5B] dark:text-[#3eb382] hover:underline"
                >
                  Forgot?
                </a>
              )}
            </div>

            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-[#1a1a1a]/40 dark:text-[#f0f3f6]/40" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-10 py-2.5 bg-[#f8f7f4] dark:bg-[#0d0f12] border border-[#dcdbd8] dark:border-[#282e36] font-mono text-xs text-[#1a1a1a] dark:text-[#f0f3f6] focus:outline-none focus:border-[#1a1a1a] dark:focus:border-white transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-[#1a1a1a]/40 dark:text-[#f0f3f6]/40 hover:text-[#1a1a1a] dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center gap-2 text-xs text-red-700 dark:text-red-300 font-mono">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-center gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-mono">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2E7D5B]" />
              <span>{successMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="btn-editorial w-full flex items-center justify-center gap-2 py-3 cursor-pointer group"
          >
            <span>{isLoading ? 'Authenticating...' : mode === 'signin' ? 'Sign In to Workspace' : 'Create Qeloma Account'}</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <p className="font-mono text-[10px] text-center text-[#1a1a1a]/50 dark:text-[#f0f3f6]/50">
          By signing in, you agree to Qeloma EU AI Act Compliance Terms & Cryptographic Audit Standards.
        </p>
      </div>
    </div>
  );
};
