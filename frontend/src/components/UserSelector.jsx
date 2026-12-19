import { useState } from 'react';
import { USERNAME_RE, setCurrentUser as saveUser } from '../api';
import { Avatar, inputClass, primaryButton } from './ui';

export default function UserSelector({ currentUser, onUserChange }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(currentUser);
  const [error, setError] = useState('');

  const open = () => {
    setValue(currentUser);
    setError('');
    setEditing(true);
  };

  const submit = e => {
    e.preventDefault();
    const name = value.trim();
    if (!USERNAME_RE.test(name)) {
      setError('1-30 chars: letters, numbers, _ . -');
      return;
    }
    saveUser(name);
    onUserChange(name);
    setEditing(false);
  };

  if (editing) {
    return (
      <form onSubmit={submit} className="relative flex gap-2 animate-fade-in">
        <input
          className={`${inputClass} w-36 sm:w-48 px-3 py-2 text-sm ${error ? 'border-rose-500/60' : ''}`}
          placeholder="Username"
          aria-label="Username"
          aria-invalid={!!error}
          value={value}
          maxLength={30}
          onChange={e => { setValue(e.target.value); setError(''); }}
          onKeyDown={e => e.key === 'Escape' && setEditing(false)}
          autoFocus
        />
        <button className={`${primaryButton} px-4 py-2 text-sm`}>Save</button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          aria-label="Cancel"
          className="px-3 py-2 rounded-xl bg-white/5 text-gray-400 text-sm hover:bg-white/10 transition-colors"
        >
          ✕
        </button>
        {error && (
          <p role="alert" className="absolute top-full left-0 mt-1 text-xs text-rose-400 whitespace-nowrap">
            {error}
          </p>
        )}
      </form>
    );
  }

  return (
    <button
      onClick={open}
      aria-label={`Signed in as ${currentUser}. Switch user`}
      className="flex items-center gap-3 px-2 sm:px-3 py-1.5 rounded-xl glass glass-hover transition-all group"
    >
      <Avatar name={currentUser} size="md" />
      <div className="hidden sm:block text-left">
        <div className="text-sm font-medium max-w-[10rem] truncate">{currentUser}</div>
        <div className="text-xs text-gray-400 group-hover:text-violet-400 transition-colors">Switch user</div>
      </div>
    </button>
  );
}
