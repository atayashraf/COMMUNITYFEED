import { useCallback, useEffect, useState } from 'react';
import { getPosts } from '../api';
import Post from './Post';

export default function Feed({ currentUser, onActivity }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    getPosts()
      .then(setPosts)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  if (loading) {
    return (
      <div className="space-y-4" aria-busy="true" aria-label="Loading posts">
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

  if (error) {
    return (
      <div className="glass rounded-2xl p-10 text-center">
        <span className="text-4xl block mb-3" aria-hidden="true">⚠️</span>
        <h3 className="text-lg font-semibold mb-1">Couldn't load the feed</h3>
        <p className="text-sm text-gray-400 mb-5">{error}</p>
        <button
          onClick={load}
          className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium transition-colors"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!posts.length) {
    return (
      <div className="glass rounded-2xl p-12 text-center">
        <span className="text-5xl block mb-4" aria-hidden="true">✨</span>
        <h3 className="text-xl font-bold mb-2">No posts yet</h3>
        <p className="text-gray-400">Be the first to share something with the community!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((p, i) => (
        <div key={p.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}>
          <Post post={p} currentUser={currentUser} onActivity={onActivity} />
        </div>
      ))}
    </div>
  );
}
