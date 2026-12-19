import { useState } from 'react';
import Feed from './components/Feed';
import Leaderboard from './components/Leaderboard';
import CreatePost from './components/CreatePost';
import UserSelector from './components/UserSelector';
import { getCurrentUser } from './api';

export default function App() {
  const [currentUser, setCurrentUser] = useState(getCurrentUser);
  const [feedVersion, setFeedVersion] = useState(0);
  // Bumped whenever karma may have changed, so the leaderboard refreshes
  const [activity, setActivity] = useState(0);
  const bumpActivity = () => setActivity(a => a + 1);

  return (
    <div className="min-h-screen text-white">
      <header className="glass sticky top-0 z-50 border-x-0 border-t-0">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20 flex-shrink-0">
              <span className="text-xl" aria-hidden="true">💬</span>
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-transparent truncate">
                Playto Community
              </h1>
              <p className="hidden sm:block text-xs text-gray-400">Connect • Share • Grow</p>
            </div>
          </div>
          <UserSelector currentUser={currentUser} onUserChange={setCurrentUser} />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
          <div className="flex-1 min-w-0 max-w-2xl w-full mx-auto lg:mx-0 space-y-5">
            <CreatePost
              currentUser={currentUser}
              onPostCreated={() => setFeedVersion(v => v + 1)}
            />
            <Feed
              key={`${currentUser}-${feedVersion}`}
              currentUser={currentUser}
              onActivity={bumpActivity}
            />
          </div>

          <aside className="w-full max-w-2xl mx-auto lg:mx-0 lg:w-80 lg:flex-shrink-0">
            <div className="lg:sticky lg:top-24 space-y-5">
              <Leaderboard currentUser={currentUser} refreshSignal={activity} />
              <KarmaInfo />
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function KarmaInfo() {
  const rules = [
    { icon: '❤️', label: 'Your post gets a like', karma: '+5', bg: 'from-pink-500 to-rose-500' },
    { icon: '💬', label: 'Your comment gets a like', karma: '+1', bg: 'from-blue-500 to-cyan-500' },
  ];
  return (
    <section className="glass rounded-2xl p-5 hidden lg:block">
      <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
        How karma works
      </h3>
      <ul className="space-y-2">
        {rules.map(r => (
          <li key={r.label} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${r.bg} flex items-center justify-center text-sm`} aria-hidden="true">
              {r.icon}
            </div>
            <span className="flex-1 text-sm">{r.label}</span>
            <span className="text-sm font-semibold text-emerald-400">{r.karma}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-gray-500 mt-3">Liking your own content earns nothing.</p>
    </section>
  );
}
