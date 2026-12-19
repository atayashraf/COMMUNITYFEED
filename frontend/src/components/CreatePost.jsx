import { useState } from 'react';
import { createPost } from '../api';
import { useAuth } from '../auth';
import { submitOnModEnter } from '../utils';
import { Avatar, ErrorText, Spinner, card, ghostButton, primaryButton } from './ui';

const MAX_LENGTH = 5000;

export default function CreatePost({ onPostCreated }) {
  const { user, openAuth } = useAuth();
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const [error, setError] = useState('');

  const expanded = focused || content.length > 0;
  const remaining = MAX_LENGTH - content.length;

  const submit = async e => {
    e.preventDefault();
    const text = content.trim();
    if (!text || loading) return;
    setLoading(true);
    setError('');
    try {
      const post = await createPost(text);
      setContent('');
      onPostCreated(post);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className={`${card} p-5 flex flex-col sm:flex-row sm:items-center gap-4`}>
        <div className="flex-1">
          <h2 className="font-semibold">Join the conversation</h2>
          <p className="text-sm text-muted mt-0.5">Log in to post, comment and earn karma.</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openAuth('login')} className={`${ghostButton} h-9 px-4`}>Log in</button>
          <button onClick={() => openAuth('register')} className={primaryButton}>Sign up</button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className={`${card} transition-colors ${expanded ? 'border-accent/50 ring-2 ring-accent/10' : ''}`}
    >
      <div className="flex gap-3 p-4">
        <Avatar name={user.username} size="md" />
        <textarea
          value={content}
          onChange={e => setContent(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={submitOnModEnter}
          maxLength={MAX_LENGTH}
          placeholder="What's on your mind?"
          aria-label="New post"
          rows={expanded ? 4 : 1}
          className="flex-1 min-w-0 resize-none bg-transparent text-[15px] leading-relaxed placeholder:text-muted/80 focus:outline-none focus-visible:ring-0 py-1.5"
        />
      </div>

      {expanded && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-border animate-fade-in">
          <div className="text-xs text-muted min-w-0">
            {error ? (
              <ErrorText>{error}</ErrorText>
            ) : remaining < 500 ? (
              <span className={remaining < 100 ? 'text-danger' : ''}>{remaining} characters left</span>
            ) : (
              <span className="hidden sm:inline">Ctrl + Enter to post</span>
            )}
          </div>
          <button
            type="submit"
            // Keep focus-loss from collapsing the form before the click registers
            onMouseDown={e => e.preventDefault()}
            disabled={!content.trim() || loading}
            className={`${primaryButton} h-8 px-3.5`}
          >
            {loading && <Spinner className="w-3.5 h-3.5" />} Post
          </button>
        </div>
      )}
    </form>
  );
}
