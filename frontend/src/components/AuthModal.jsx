import { useEffect, useState } from 'react';
import { login, register } from '../api';
import { ErrorText, Spinner, inputClass, primaryButton } from './ui';

const COPY = {
  login: { title: 'Welcome back', action: 'Log in', switchText: "Don't have an account?", switchTo: 'register', switchLabel: 'Sign up' },
  register: { title: 'Join the community', action: 'Create account', switchText: 'Already have an account?', switchTo: 'login', switchLabel: 'Log in' },
};

export default function AuthModal({ mode, onModeChange, onClose, onAuthenticated }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null); // ApiError
  const copy = COPY[mode];

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const switchMode = () => {
    setError(null);
    onModeChange(copy.switchTo);
  };

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const fn = mode === 'login' ? login : register;
      onAuthenticated(await fn(username.trim(), password));
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };

  const fieldError = name => error?.fields?.[name];
  const generalError = error && !fieldError('username') && !fieldError('password') ? error.message : '';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onMouseDown={e => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
        className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#1c1f3a]/95 shadow-2xl shadow-black/50 p-6 text-white"
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 id="auth-title" className="text-xl font-bold">{copy.title}</h2>
            <p className="text-sm text-gray-400 mt-0.5">
              {mode === 'login' ? 'Log in to post, comment and earn karma.' : 'Pick a username and password.'}
            </p>
          </div>
          <button onClick={onClose} aria-label="Close" className="p-1.5 -mr-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10">
            ✕
          </button>
        </div>

        <form onSubmit={submit} className="space-y-4" noValidate>
          <label className="block">
            <span className="text-sm text-gray-300">Username</span>
            <input
              className={`${inputClass} mt-1 px-3.5 py-2.5 ${fieldError('username') ? 'border-rose-500/60' : ''}`}
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={30}
              autoFocus
              required
            />
            <span className="block mt-1"><ErrorText>{fieldError('username')}</ErrorText></span>
          </label>

          <label className="block">
            <span className="text-sm text-gray-300">Password</span>
            <input
              type="password"
              className={`${inputClass} mt-1 px-3.5 py-2.5 ${fieldError('password') ? 'border-rose-500/60' : ''}`}
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              required
            />
            <span className="block mt-1">
              {fieldError('password')
                ? <ErrorText>{fieldError('password')}</ErrorText>
                : mode === 'register' && <span className="text-xs text-gray-500">At least 8 characters, not too common.</span>}
            </span>
          </label>

          <ErrorText>{generalError}</ErrorText>

          <button
            type="submit"
            disabled={loading || !username.trim() || !password}
            className={`${primaryButton} w-full py-2.5`}
          >
            {loading && <Spinner />} {copy.action}
          </button>
        </form>

        <p className="text-sm text-gray-400 text-center mt-5">
          {copy.switchText}{' '}
          <button onClick={switchMode} className="text-violet-300 hover:text-violet-200 font-medium">
            {copy.switchLabel}
          </button>
        </p>
      </div>
    </div>
  );
}
