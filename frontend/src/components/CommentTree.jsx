import { useState } from 'react';
import { createComment, deleteComment, likeComment, unlikeComment } from '../api';
import { useAuth } from '../auth';
import { useFlashError, useLike } from '../hooks';
import { countComments, submitOnModEnter, timeAgo } from '../utils';
import {
  Avatar, ChevronIcon, ErrorText, HeartIcon, ReplyIcon, Spinner, TrashIcon, YouBadge,
  inputClass, primaryButton,
} from './ui';

// Past this depth, stop indenting so deep threads stay readable on phones
const MAX_INDENT_DEPTH = 5;

export default function CommentTree({ comments, depth = 0, ...rest }) {
  return (
    <div className="space-y-4">
      {comments.map(c => (
        <Comment key={c.id} comment={c} depth={depth} {...rest} />
      ))}
    </div>
  );
}

function Comment({ comment, postId, currentUser, onChange, onActivity, depth }) {
  const { requireAuth, refreshUser } = useAuth();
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

  const deleted = comment.is_deleted;
  const authorName = comment.author?.username;
  const isAuthor = !deleted && authorName === currentUser;
  const children = comment.children || [];
  const replyCount = countComments(children, { skipDeleted: true });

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
    if (!confirm('Delete this comment? Replies to it will stay.')) return;
    setDeleting(true);
    try {
      await deleteComment(comment.id);
      await onChange();
      onActivity();
      refreshUser(); // karma from this comment's likes is revoked
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  const action = 'inline-flex items-center gap-1 h-7 px-2 rounded-md text-xs font-medium text-muted transition-colors';
  const indent = depth < MAX_INDENT_DEPTH;

  return (
    <div className={deleting ? 'opacity-50 pointer-events-none' : ''}>
      <div className="group flex gap-2.5">
        {deleted ? (
          <div className="w-7 h-7 rounded-full border border-dashed border-border flex-shrink-0" aria-hidden="true" />
        ) : (
          <Avatar name={authorName} size="sm" />
        )}

        <div className="flex-1 min-w-0">
          {deleted ? (
            <p className="text-sm text-muted italic leading-7">Comment deleted</p>
          ) : (
            <>
              <div className="flex items-center gap-2 min-h-7">
                <span className="text-sm font-semibold truncate">{authorName}</span>
                {isAuthor && <YouBadge />}
                <time
                  className="text-xs text-muted whitespace-nowrap"
                  dateTime={comment.created_at}
                  title={new Date(comment.created_at).toLocaleString()}
                >
                  {timeAgo(comment.created_at)}
                </time>
                {isAuthor && (
                  <button
                    onClick={handleDelete}
                    aria-label="Delete comment"
                    title="Delete"
                    className="ml-auto p-1 rounded-md text-muted hover:text-danger hover:bg-subtle transition sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    {deleting ? <Spinner className="w-3.5 h-3.5" /> : <TrashIcon className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{comment.content}</p>
            </>
          )}

          <div className="flex items-center flex-wrap gap-0.5 mt-1 -ml-2">
            {!deleted && (
              <>
                <button
                  onClick={requireAuth(toggle)}
                  aria-pressed={liked}
                  aria-label={liked ? 'Unlike comment' : 'Like comment'}
                  className={`${action} ${liked ? 'text-like hover:bg-like/10' : 'hover:text-like hover:bg-subtle'}`}
                >
                  <HeartIcon filled={liked} className="w-3.5 h-3.5" />
                  {count > 0 && <span className="tabular-nums">{count}</span>}
                </button>
                <button
                  onClick={requireAuth(() => setShowReply(s => !s))}
                  aria-expanded={showReply}
                  className={`${action} ${showReply ? 'text-fg bg-subtle' : 'hover:text-fg hover:bg-subtle'}`}
                >
                  <ReplyIcon className="w-3.5 h-3.5" /> Reply
                </button>
              </>
            )}
            {replyCount > 0 && (
              <button
                onClick={() => setCollapsed(c => !c)}
                aria-expanded={!collapsed}
                className={`${action} hover:text-fg hover:bg-subtle`}
              >
                <ChevronIcon className={`w-3.5 h-3.5 transition-transform ${collapsed ? '' : 'rotate-90'}`} />
                {collapsed ? `${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}` : 'Hide'}
              </button>
            )}
            <span className="ml-1"><ErrorText>{error}</ErrorText></span>
          </div>

          {showReply && (
            <form onSubmit={submitReply} className="mt-2 flex items-center gap-2 animate-fade-in">
              <input
                value={reply}
                onChange={e => setReply(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Escape') { setShowReply(false); setReply(''); }
                  submitOnModEnter(e);
                }}
                maxLength={2000}
                className={`${inputClass} h-8 px-3 flex-1`}
                placeholder={`Reply to ${authorName}…`}
                aria-label={`Reply to ${authorName}`}
                autoFocus
              />
              <button
                type="submit"
                disabled={!reply.trim() || submitting}
                className={`${primaryButton} h-8 px-3`}
              >
                {submitting ? <Spinner className="w-3.5 h-3.5" /> : 'Reply'}
              </button>
            </form>
          )}
        </div>
      </div>

      {!collapsed && children.length > 0 && (
        // Thread line sits under the avatar's centre (avatar is 28px wide)
        <div className={`mt-3 ${indent ? 'ml-[13px] pl-[21px]' : 'pl-3'} border-l border-border`}>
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
