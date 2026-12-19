import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth';
import { Avatar, Spinner, primaryButton } from './ui';

export default function UserMenu() {
  const { user, checking, openAuth, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = e => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = e => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (checking) return <Spinner className="w-5 h-5 text-gray-400" />;

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => openAuth('login')}
          className="px-3 sm:px-4 py-2 rounded-xl text-sm font-medium text-gray-300 hover:text-white hover:bg-white/10 transition-colors"
        >
          Log in
        </button>
        <button onClick={() => openAuth('register')} className={`${primaryButton} px-3 sm:px-4 py-2 text-sm`}>
          Sign up
        </button>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex items-center gap-3 px-2 sm:px-3 py-1.5 rounded-xl glass glass-hover transition-all"
      >
        <Avatar name={user.username} size="md" />
        <div className="hidden sm:block text-left">
          <div className="text-sm font-medium max-w-[10rem] truncate">{user.username}</div>
          <div className="text-xs text-emerald-400 tabular-nums">{user.karma} karma</div>
        </div>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-48 rounded-xl border border-white/10 bg-[#1c1f3a] shadow-xl shadow-black/40 p-1.5 animate-fade-in"
        >
          <div className="px-3 py-2 sm:hidden border-b border-white/10 mb-1">
            <div className="text-sm font-medium truncate">{user.username}</div>
            <div className="text-xs text-emerald-400">{user.karma} karma</div>
          </div>
          <button
            role="menuitem"
            onClick={() => { setOpen(false); logout(); }}
            className="w-full text-left px-3 py-2 rounded-lg text-sm text-gray-300 hover:bg-white/10 hover:text-white"
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
