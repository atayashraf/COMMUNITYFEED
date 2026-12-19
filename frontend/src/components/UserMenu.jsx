import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../auth';
import { Avatar, LogoutIcon, Spinner, ghostButton, primaryButton } from './ui';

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

  if (checking) return <Spinner className="w-4 h-4 text-muted mx-2" />;

  if (!user) {
    return (
      <div className="flex items-center gap-1.5">
        <button onClick={() => openAuth('login')} className={`${ghostButton} h-9 px-3`}>
          Log in
        </button>
        <button onClick={() => openAuth('register')} className={primaryButton}>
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
        aria-label="Account menu"
        className="flex items-center gap-2 h-9 pl-1 pr-1 sm:pr-3 rounded-full hover:bg-subtle transition-colors"
      >
        <Avatar name={user.username} size="sm" />
        <span className="hidden sm:block text-sm font-medium max-w-[9rem] truncate">{user.username}</span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-surface shadow-lg shadow-black/5 dark:shadow-black/40 overflow-hidden animate-fade-in"
        >
          <div className="px-4 py-3 border-b border-border">
            <div className="text-sm font-medium truncate">{user.username}</div>
            <div className="text-xs text-muted mt-0.5">
              <span className="font-semibold text-fg tabular-nums">{user.karma}</span> karma all-time
            </div>
          </div>
          <div className="p-1">
            <button
              role="menuitem"
              onClick={() => { setOpen(false); logout(); }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted hover:bg-subtle hover:text-fg transition-colors"
            >
              <LogoutIcon className="w-4 h-4" /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
