import { useState } from 'react';
import Feed from './components/Feed';
import Leaderboard from './components/Leaderboard';
import UserMenu from './components/UserMenu';
import { MoonIcon, SunIcon, card, iconButton } from './components/ui';
import { useAuth } from './auth';
import { useTheme } from './hooks';

export default function App() {
  const { user, checking, refreshUser } = useAuth();
  const { theme, toggle: toggleTheme } = useTheme();
  const currentUser = user?.username ?? null;
  // Bumped whenever karma may have changed, so the leaderboard refreshes
  const [activity, setActivity] = useState(0);
  const bumpActivity = () => setActivity(a => a + 1);
  const onKarmaChanged = () => {
    bumpActivity();
    refreshUser();
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-border bg-bg/80 backdrop-blur">
        <div className="max-w-5xl mx-auto h-14 px-4 sm:px-6 flex items-center justify-between gap-4">
          <a href="/" className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-accent text-accent-fg flex items-center justify-center text-sm font-bold">
              P
            </span>
            <span className="font-semibold tracking-tight">Playto Community</span>
          </a>

          <div className="flex items-center gap-1.5">
            <button
              onClick={toggleTheme}
              className={iconButton}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <UserMenu />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 lg:py-8">
        <div className="flex flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_288px] gap-6 lg:gap-8 items-start">
          {/* Sidebar first in the DOM so it sits above the feed on phones */}
          <aside className="w-full lg:col-start-2 lg:row-start-1 lg:sticky lg:top-[5.5rem] space-y-4">
            <Leaderboard currentUser={currentUser} refreshSignal={activity} />
            <KarmaInfo />
          </aside>

          <div className="w-full min-w-0 lg:col-start-1 lg:row-start-1">
            {/* Remount on login/logout so is_liked reflects the new user */}
            {!checking && (
              <Feed
                key={currentUser ?? 'anonymous'}
                currentUser={currentUser}
                onActivity={bumpActivity}
                onKarmaChanged={onKarmaChanged}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function KarmaInfo() {
  return (
    <section className={`${card} p-4 hidden lg:block`}>
      <h3 className="text-sm font-semibold">How karma works</h3>
      <dl className="mt-3 space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Like on your post</dt>
          <dd className="font-medium tabular-nums">+5</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Like on your comment</dt>
          <dd className="font-medium tabular-nums">+1</dd>
        </div>
      </dl>
      <p className="mt-3 pt-3 border-t border-border text-xs text-muted">
        Leaderboard counts karma from the last 24 hours. Liking your own content earns nothing.
      </p>
    </section>
  );
}
