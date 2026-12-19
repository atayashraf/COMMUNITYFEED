import { useCallback, useEffect, useRef, useState } from 'react';
import { cursorFrom, getPosts } from '../api';
import CreatePost from './CreatePost';
import Post from './Post';
import { Spinner } from './ui';

export default function Feed({ currentUser, onActivity, onKarmaChanged }) {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null); // next page; null = no more
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const sentinelRef = useRef(null);

  const fetchFirstPage = useCallback(() => {
    getPosts()
      .then(page => {
        setPosts(page.results);
        setCursor(cursorFrom(page.next));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const loadMore = useCallback(() => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    getPosts(cursor)
      .then(page => {
        // Dedupe: posts created locally may also arrive in later pages
        setPosts(prev => {
          const seen = new Set(prev.map(p => p.id));
          return [...prev, ...page.results.filter(p => !seen.has(p.id))];
        });
        setCursor(cursorFrom(page.next));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoadingMore(false));
  }, [cursor, loadingMore]);

  useEffect(fetchFirstPage, [fetchFirstPage]);

  const retry = () => {
    setLoading(true);
    setError('');
    fetchFirstPage();
  };

  // Show a post the user just created at the top, without refetching
  const addPost = post => setPosts(prev => [post, ...prev]);

  // Infinite scroll: load the next page when the sentinel nears the viewport
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !cursor) return;
    const observer = new IntersectionObserver(
      entries => entries[0].isIntersecting && loadMore(),
      { rootMargin: '400px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [cursor, loadMore]);

  const removePost = id => setPosts(prev => prev.filter(p => p.id !== id));

  const composer = <CreatePost onPostCreated={addPost} />;

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading posts">
        {composer}
        {[...Array(3)].map((_, i) => (
          <div key={i} className="glass rounded-2xl p-5 animate-pulse">
            <div className="flex gap-4">
              <div className="w-11 h-11 rounded-xl bg-white/10" />
              <div className="flex-1 space-y-3">
                <div className="h-4 bg-white/10 rounded w-1/4" />
                <div className="h-4 bg-white/10 rounded w-3/4" />
                <div className="h-4 bg-white/10 rounded w-1/2" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error && !posts.length) {
    return (
      <div className="glass rounded-2xl p-10 text-center">
        <span className="text-4xl block mb-3" aria-hidden="true">⚠️</span>
        <h3 className="text-lg font-semibold mb-1">Couldn't load the feed</h3>
        <p className="text-sm text-gray-400 mb-5">{error}</p>
        <button
          onClick={retry}
          className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!posts.length) {
    return (
      <div className="space-y-4">
        {composer}
        <div className="glass rounded-2xl p-12 text-center">
          <span className="text-5xl block mb-4" aria-hidden="true">✨</span>
          <h3 className="text-xl font-bold mb-2">No posts yet</h3>
          <p className="text-gray-400">Be the first to share something with the community!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {composer}
      {posts.map((p, i) => (
        <div key={p.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i % 10, 10) * 40}ms` }}>
          <Post
            post={p}
            currentUser={currentUser}
            onActivity={onActivity}
            onDeleted={() => { removePost(p.id); onKarmaChanged(); }}
          />
        </div>
      ))}

      <div ref={sentinelRef} className="flex justify-center py-4">
        {cursor ? (
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-sm text-gray-300 transition-colors"
          >
            {loadingMore ? <><Spinner /> Loading…</> : error ? 'Retry loading more' : 'Load more'}
          </button>
        ) : (
          <p className="text-sm text-gray-500">You're all caught up ✨</p>
        )}
      </div>
    </div>
  );
}
