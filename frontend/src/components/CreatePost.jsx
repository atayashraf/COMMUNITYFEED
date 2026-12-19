import { useState } from 'react';
import { createPost } from '../api';
import { submitOnModEnter } from '../utils';
import { Avatar, ErrorText, SendIcon, Spinner, inputClass, primaryButton } from './ui';

const MAX_LENGTH = 5000;

export default function CreatePost({ currentUser, onPostCreated }) {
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
      await createPost(text);
      setContent('');
      setFocused(false);
      onPostCreated();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={submit}
      className={`glass rounded-2xl p-4 sm:p-5 transition-shadow duration-300 ${expanded ? 'ring-2 ring-violet-500/40' : ''}`}
    >
      <div className="flex gap-3 sm:gap-4">
        <Avatar name={currentUser} size="lg" />

        <div className="flex-1 min-w-0 space-y-3">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={submitOnModEnter}
            maxLength={MAX_LENGTH}
            placeholder="Share something with the community..."
            aria-label="New post"
            className={`${inputClass} px-4 py-3 resize-none`}
            rows={expanded ? 4 : 2}
          />

          {expanded && (
            <div className="flex items-center justify-between gap-3 animate-fade-in">
              <div className="text-xs text-gray-500 space-y-1">
                <ErrorText>{error}</ErrorText>
                {!error && (
                  <span>
                    <kbd className="font-sans">Ctrl</kbd> + <kbd className="font-sans">Enter</kbd> to post
                    {remaining < 500 && (
                      <span className={`ml-2 ${remaining < 100 ? 'text-amber-400' : ''}`}>
                        · {remaining} left
                      </span>
                    )}
                  </span>
                )}
              </div>

              <button
                type="submit"
                // Keep focus-loss from collapsing the form before the click registers
                onMouseDown={e => e.preventDefault()}
                disabled={!content.trim() || loading}
                className={`${primaryButton} px-5 py-2 text-sm flex-shrink-0`}
              >
                {loading ? <><Spinner /> Posting...</> : <><SendIcon className="w-4 h-4" /> Post</>}
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
