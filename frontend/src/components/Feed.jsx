import { useCallback, useEffect, useRef, useState } from 'react';
import { cursorFrom, getPosts } from '../api';
import CreatePost from './CreatePost';
import Post from './Post';
import { Spinner, card, secondaryButton } from './ui';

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

  const addPost = post => setPosts(prev => [post, ...prev]);
  const removePost = id => setPosts(prev => prev.filter(p => p.id !== id));

  let body;
  if (loading) {
    body = [...Array(3)].map((_, i) => <PostSkeleton key={i} />);
  } else if (error && !posts.length) {
    body = (
      <div className={`${card} px-6 py-12 text-center`}>
        <h3 className="font-semibold">Couldn't load the feed</h3>
        <p className="text-sm text-muted mt-1">{error}</p>
        <button onClick={retry} className={`${secondaryButton} mt-5`}>Try again</button>
      </div>
    );
  } else if (!posts.length) {
    body = (
      <div className={`${card} px-6 py-12 text-center`}>
        <h3 className="font-semibold">No posts yet</h3>
        <p className="text-sm text-muted mt-1">Be the first to share something with the community.</p>
      </div>
    );
  } else {
    body = (
      <>
        {posts.map(p => (
          <Post
            key={p.id}
            post={p}
            currentUser={currentUser}
            onActivity={onActivity}
            onDeleted={() => { removePost(p.id); onKarmaChanged(); }}
          />
        ))}
        <div ref={sentinelRef} className="flex justify-center pt-2 pb-6">
          {cursor ? (
            <button onClick={loadMore} disabled={loadingMore} className={secondaryButton}>
              {loadingMore ? <><Spinner /> Loading</> : error ? 'Retry' : 'Load more'}
            </button>
          ) : (
            <p className="text-xs text-muted">You're all caught up</p>
          )}
        </div>
      </>
    );
  }

  return (
    <div className="space-y-4">
      <CreatePost onPostCreated={addPost} />
      <div className="space-y-3" aria-busy={loading}>{body}</div>
    </div>
  );
}

function PostSkeleton() {
  return (
    <div className={`${card} p-5 animate-pulse`}>
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-subtle" />
        <div className="space-y-2">
          <div className="h-3 w-24 rounded bg-subtle" />
          <div className="h-2.5 w-12 rounded bg-subtle" />
        </div>
      </div>
      <div className="mt-4 space-y-2">
        <div className="h-3 rounded bg-subtle" />
        <div className="h-3 w-2/3 rounded bg-subtle" />
      </div>
    </div>
  );
}
