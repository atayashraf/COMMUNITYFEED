import { useCallback, useEffect, useState } from 'react';
import { getLeaderboard } from '../api';
import { Avatar, ChevronIcon, card } from './ui';

const POLL_MS = 60_000;

export default function Leaderboard({ currentUser, refreshSignal }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false); // collapsible on phones only

  const load = useCallback(() => {
    getLeaderboard()
      .then(data => { setUsers(data); setError(''); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Refetch on mount, after likes (refreshSignal) and periodically
  useEffect(load, [load, refreshSignal]);
  useEffect(() => {
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  const leader = users[0];

  return (
    <section className={card} aria-labelledby="leaderboard-title">
      <button
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left lg:cursor-default"
      >
        <div>
          <h2 id="leaderboard-title" className="text-sm font-semibold">Top contributors</h2>
          <p className="text-xs text-muted mt-0.5">Last 24 hours</p>
        </div>
        <span className="flex items-center gap-2 lg:hidden text-xs text-muted">
          {!open && leader && <span className="truncate max-w-[9rem]">#1 {leader.username}</span>}
          <ChevronIcon className={`w-4 h-4 transition-transform ${open ? 'rotate-90' : ''}`} />
        </span>
      </button>

      <div className={`${open ? 'block' : 'hidden'} lg:block border-t border-border`}>
        {loading ? (
          <ul className="p-2 space-y-1 animate-pulse">
            {[...Array(5)].map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-2 py-2">
                <div className="w-7 h-7 rounded-full bg-subtle" />
                <div className="h-3 flex-1 rounded bg-subtle" />
              </li>
            ))}
          </ul>
        ) : error && !users.length ? (
          <p className="px-4 py-6 text-sm text-muted text-center">Couldn't load leaderboard.</p>
        ) : users.length === 0 ? (
          <p className="px-4 py-6 text-sm text-muted text-center">
            No karma earned yet today.
            <br />
            Likes on your posts will put you here.
          </p>
        ) : (
          <ol className="p-2">
            {users.map(u => {
              const isCurrentUser = u.username === currentUser;
              return (
                <li
                  key={u.user_id}
                  className={`flex items-center gap-3 px-2 py-2 rounded-lg ${isCurrentUser ? 'bg-accent/5' : ''}`}
                >
                  <span
                    className={`w-5 text-center text-xs font-semibold tabular-nums ${u.rank === 1 ? 'text-accent' : 'text-muted'}`}
                  >
                    {u.rank}
                  </span>
                  <Avatar name={u.username} size="sm" />
                  <span className="flex-1 min-w-0 truncate text-sm font-medium">
                    {u.username}
                    {isCurrentUser && <span className="ml-1.5 text-xs font-normal text-muted">(you)</span>}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">{u.karma}</span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
