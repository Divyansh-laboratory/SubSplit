import React, { useState, useEffect, useRef } from 'react';
import { X, LogIn, UserPlus, Eye, EyeOff, AlertCircle, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useFocusTrap from '../../utils/useFocusTrap';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import ModalPortal from '../ui/ModalPortal';

export default function AuthModal({ isOpen, onClose, initialMode = 'login', onShowToast }) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState(initialMode); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [dpdpConsent, setDpdpConsent] = useState(true);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const modalRef = useRef(null);
  useBodyScrollLock(isOpen);

  useFocusTrap(modalRef, isOpen);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
  }, [initialMode, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const user = await login(email, password);
      setIsLoading(false);
      onClose();
      if (onShowToast) {
        onShowToast(`Welcome back, ${user.name}! You are now signed in.`);
      }
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Failed to log in. Please check your credentials.');
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!dpdpConsent) {
      setError('Please accept the DPDP data processing consent to create an account.');
      return;
    }

    setIsLoading(true);

    try {
      const user = await signup(name, email, password);
      setIsLoading(false);
      onClose();
      if (onShowToast) {
        onShowToast(`Account created for ${user.name}! Welcome to SubSplit.`);
      }
    } catch (err) {
      setIsLoading(false);
      setError(err.message || 'Failed to create account.');
    }
  };

  return (
    <ModalPortal>
      <div 
        className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 subsplit-modal-backdrop animate-fadeIn"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div 
        ref={modalRef}
        className="bg-[#FBF9F5] rounded-[24px] max-w-md w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden border border-[rgba(15,33,56,0.15)] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#16324F] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#2FBE7B] text-[#0F2138] flex items-center justify-center font-bold">
              {mode === 'login' ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
            </div>
            <div>
              <h2 id="auth-modal-title" className="font-heading text-lg font-bold">
                {mode === 'login' ? 'Log in to SubSplit' : 'Create SubSplit Account'}
              </h2>
              <p className="text-xs text-[#94A3B8]">
                {mode === 'login' 
                  ? 'Access your subscription vaults and escrow ledger' 
                  : 'Start splitting subscription costs with zero debt liability'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close authentication modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Mode Toggle Tabs */}
        <div className="flex border-b border-[rgba(15,33,56,0.08)] bg-white px-5 pt-3">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer text-center ${
              mode === 'login'
                ? 'border-[#0F2138] text-[#0F2138]'
                : 'border-transparent text-[#63728A] hover:text-[#0F2138]'
            }`}
          >
            Log In / Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
            }}
            className={`flex-1 pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer text-center ${
              mode === 'signup'
                ? 'border-[#0F2138] text-[#0F2138]'
                : 'border-transparent text-[#63728A] hover:text-[#0F2138]'
            }`}
          >
            Sign Up / Register
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {error && (
            <div className="bg-[#FFF1F2] border border-[#FECDD3] rounded-xl p-3 text-xs text-[#9F1239] flex items-center gap-2 animate-fadeIn">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#0F2138] block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. aanya@subsplit.app"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0F2138] block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 pr-9 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span>Signing In...</span>
                ) : (
                  <>
                    <span>Log In</span>
                    <ArrowRight className="w-4 h-4 text-[#2FBE7B]" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold text-[#0F2138] block mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Divya Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0F2138] block mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. divya@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#0F2138] block mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    maxLength={128}
                    placeholder="Create a password (min 8 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-white border border-gray-300 rounded-lg px-3 py-2 pr-9 text-xs text-[#0F2138] focus:outline-none focus:ring-2 focus:ring-[#0F2138]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* DPDP Consent Checkbox */}
              <label className="flex items-start gap-2 text-[11px] text-[#4B5970] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={dpdpConsent}
                  onChange={(e) => setDpdpConsent(e.target.checked)}
                  className="mt-0.5 accent-[#2FBE7B] rounded"
                />
                <span className="leading-snug">
                  I give explicit consent under India’s <strong>DPDP Act 2023</strong> for SubSplit to process my name and email strictly for subscription vault management and escrow reminders.
                </span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-[#0F2138] hover:bg-[#16324F] text-white text-xs font-bold transition-all cursor-pointer shadow-xs flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <span>Creating Account...</span>
                ) : (
                  <>
                    <span>Create Account & Sign In</span>
                    <ArrowRight className="w-4 h-4 text-[#2FBE7B]" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-white p-3.5 border-t border-gray-200 text-center text-xs text-[#63728A]">
          {mode === 'login' ? (
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => setMode('signup')}
                className="font-bold text-[#0F2138] hover:underline cursor-pointer"
              >
                Sign up free
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button
                type="button"
                onClick={() => setMode('login')}
                className="font-bold text-[#0F2138] hover:underline cursor-pointer"
              >
                Log in
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  </ModalPortal>
);
}
