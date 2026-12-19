import { useState } from 'react';
import { createComment, likeComment, unlikeComment, deleteComment } from '../api';
import { useFlashError, useLike } from '../hooks';
import { countComments, submitOnModEnter, timeAgo } from '../utils';
import {
  Avatar, ChevronIcon, ErrorText, HeartIcon, ReplyIcon, Spinner, TrashIcon, YouBadge,
  inputClass, primaryButton,
} from './ui';

// Past this depth, stop indenting so deep threads stay readable on phones
const MAX_INDENT_DEPTH = 5;

export default function CommentTree({ comments, depth = 0, ...rest }) {
  const indent = depth === 0
    ? ''
    : depth <= MAX_INDENT_DEPTH
      ? 'ml-3 sm:ml-5 pl-3 sm:pl-4 border-l-2 border-white/10'
      : 'pl-3 border-l-2 border-white/5';

  return (
    <div className={indent}>
      {comments.map(c => (
        <Comment key={c.id} comment={c} depth={depth} {...rest} />
      ))}
    </div>
  );
}

function Comment({ comment, postId, currentUser, onChange, onActivity, depth }) {
  const [error, setError] = useFlashError();
  const { liked, count, toggle } = useLike({
    initialLiked: comment.is_liked,
    initialCount: comment.like_count,
    like: () => likeComment(comment.id),
    unlike: () => unlikeComment(comment.id),
    onSuccess: onActivity,
    onError: setError,
  });

  const [reply, setReply] = useState('');
  const [showReply, setShowReply] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isAuthor = comment.author.username === currentUser;
  const children = comment.children || [];
  const descendantCount = countComments(children);

  const submitReply = async e => {
    e.preventDefault();
    const text = reply.trim();
    if (!text || submitting) return;
    setSubmitting(true);
    try {
      await createComment(postId, text, comment.id);
      setReply('');
      setShowReply(false);
      setCollapsed(false);
      await onChange();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const extra = descendantCount ? ` Its ${descendantCount} ${descendantCount === 1 ? 'reply' : 'replies'} will be deleted too.` : '';
    if (!confirm(`Delete this comment?${extra}`)) return;
    setDeleting(true);
    try {
      await deleteComment(comment.id);
      await onChange();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const actionBtn = 'flex items-center gap-1 px-2 py-1 rounded-lg text-xs transition-colors';

  return (
    <div className="py-1.5 animate-fade-in">
      <div className="group flex gap-2.5 sm:gap-3">
        <Avatar name={comment.author.username} size="sm" />

        <div className="flex-1 min-w-0">
          <div className="bg-white/5 rounded-xl px-3.5 py-2.5 hover:bg-white/[0.07] transition-colors">
            <div className="flex items-center gap-2 mb-0.5">
              <span className="font-medium text-sm truncate">{comment.author.username}</span>
              {isAuthor && <YouBadge />}
              <time className="text-gray-500 text-xs whitespace-nowrap" dateTime={comment.created_at} title={new Date(comment.created_at).toLocaleString()}>
                {timeAgo(comment.created_at)}
              </time>

              {isAuthor && (
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  aria-label="Delete comment"
                  title="Delete comment"
                  className="ml-auto p-1 rounded text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                >
                  {deleting ? <Spinner /> : <TrashIcon className="w-4 h-4" />}
                </button>
              )}
            </div>
            <p className="text-gray-300 text-sm whitespace-pre-wrap break-words">{comment.content}</p>
          </div>

          <div className="flex items-center flex-wrap gap-1 mt-1 ml-1">
            <button
              onClick={toggle}
              aria-pressed={liked}
              aria-label={liked ? 'Unlike comment' : 'Like comment'}
              className={`${actionBtn} ${liked ? 'text-pink-400 bg-pink-500/10' : 'text-gray-500 hover:text-pink-400 hover:bg-pink-500/10'}`}
            >
              <HeartIcon filled={liked} className="w-3.5 h-3.5" />
              {count > 0 && <span className="tabular-nums">{count}</span>}
            </button>

            <button
              onClick={() => setShowReply(s => !s)}
              aria-expanded={showReply}
              className={`${actionBtn} ${showReply ? 'text-blue-400 bg-blue-500/10' : 'text-gray-500 hover:text-blue-400 hover:bg-blue-500/10'}`}
            >
              <ReplyIcon className="w-3.5 h-3.5" />
              Reply
            </button>

            {descendantCount > 0 && (
              <button
                onClick={() => setCollapsed(c => !c)}
                aria-expanded={!collapsed}
                className={`${actionBtn} text-gray-500 hover:text-white hover:bg-white/10`}
              >
                <ChevronIcon className={`w-3.5 h-3.5 transition-transform ${collapsed ? '' : 'rotate-90'}`} />
                {collapsed
                  ? `Show ${descendantCount} ${descendantCount === 1 ? 'reply' : 'replies'}`
                  : 'Hide replies'}
              </button>
            )}

            <ErrorText>{error}</ErrorText>
          </div>

          {showReply && (
            <form onSubmit={submitReply} className="mt-2 flex gap-2 animate-fade-in">
              <Avatar name={currentUser} size="xs" />
              <input
                value={reply}
                onChange={e => setReply(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Escape') { setShowReply(false); setReply(''); }
                  submitOnModEnter(e);
                }}
                maxLength={2000}
                className={`${inputClass} flex-1 rounded-lg px-3 py-1.5 text-sm`}
                placeholder={`Reply to ${comment.author.username}...`}
                aria-label={`Reply to ${comment.author.username}`}
                autoFocus
              />
              <button
                type="submit"
                disabled={!reply.trim() || submitting}
                className={`${primaryButton} rounded-lg px-3 py-1.5 text-xs min-w-[3.5rem]`}
              >
                {submitting ? <Spinner className="w-3.5 h-3.5" /> : 'Reply'}
              </button>
            </form>
          )}
        </div>
      </div>

      {!collapsed && children.length > 0 && (
        <div className="mt-1">
          <CommentTree
            comments={children}
            postId={postId}
            currentUser={currentUser}
            onChange={onChange}
            onActivity={onActivity}
            depth={depth + 1}
          />
        </div>
      )}
    </div>
  );
}
