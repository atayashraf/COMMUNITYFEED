import { useCallback, useEffect, useState } from 'react';
import { getLeaderboard } from '../api';
import { Avatar } from './ui';

const MEDALS = ['🥇', '🥈', '🥉'];
const POLL_MS = 60_000;

export default function Leaderboard({ currentUser, refreshSignal }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    getLeaderboard()
      .then(data => { setUsers(data); setError(''); })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Refetch on mount, after likes (refreshSignal) and periodically,
  // without flashing the skeleton again.
  useEffect(load, [load, refreshSignal]);
  useEffect(() => {
    const id = setInterval(load, POLL_MS);
    return () => clearInterval(id);
  }, [load]);

  return (
    <section className="glass rounded-2xl overflow-hidden" aria-labelledby="leaderboard-title">
      <div className="px-5 py-4 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 border-b border-white/10 flex items-center gap-2">
        <span className="text-xl" aria-hidden="true">🏆</span>
        <div>
          <h2 id="leaderboard-title" className="font-bold">Top Contributors</h2>
          <p className="text-xs text-gray-400">Karma earned in the last 24 hours</p>
        </div>
      </div>

      <div className="p-3">
        {loading ? (
          <div className="space-y-2 animate-pulse">
            {[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white/5 rounded-xl" />)}
          </div>
        ) : error && !users.length ? (
          <p className="text-center py-8 text-sm text-gray-400">Couldn't load leaderboard</p>
        ) : users.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <span className="text-3xl block mb-2" aria-hidden="true">🌟</span>
            <p className="text-sm">No karma earned yet today</p>
            <p className="text-xs mt-1">Be the first to contribute!</p>
          </div>
        ) : (
          <ol className="space-y-2">
            {users.map((u, i) => {
              const isCurrentUser = u.username === currentUser;
              return (
                <li
                  key={u.user_id}
                  className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors animate-slide-in
                    ${isCurrentUser
                      ? 'bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 border border-violet-500/30'
                      : 'bg-white/5 hover:bg-white/10 border border-transparent'}`}
                  style={{ animationDelay: `${i * 50}ms` }}
                >
                  <span className="w-7 text-center text-lg font-bold text-gray-400" aria-label={`Rank ${u.rank}`}>
                    {MEDALS[i] || <span className="text-sm">{u.rank}</span>}
                  </span>
                  <Avatar name={u.username} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium truncate ${isCurrentUser ? 'text-violet-200' : ''}`}>
                      {u.username}
                    </div>
                    {isCurrentUser && <div className="text-xs text-violet-400">That's you!</div>}
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold leading-none tabular-nums">{u.karma}</div>
                    <div className="text-[11px] text-gray-500 mt-0.5">karma</div>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </div>
    </section>
  );
}
