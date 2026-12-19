import { useState } from 'react';
import { createComment, deletePost, getComments, likePost, unlikePost, updatePost } from '../api';
import { useAuth } from '../auth';
import { useFlashError, useLike } from '../hooks';
import { countComments, submitOnModEnter, timeAgo } from '../utils';
import CommentTree from './CommentTree';
import {
  Avatar, ChatIcon, ErrorText, HeartIcon, PencilIcon, Spinner, TrashIcon, YouBadge,
  card, ghostButton, iconButton, inputClass, primaryButton,
} from './ui';

const MAX_LENGTH = 5000;

export default function Post({ post, currentUser, onActivity, onDeleted }) {
  const { user, requireAuth, openAuth } = useAuth();
  const [error, setError] = useFlashError();
  const { liked, count, toggle } = useLike({
    initialLiked: post.is_liked,
    initialCount: post.like_count,
    like: () => likePost(post.id),
    unlike: () => unlikePost(post.id),
    onSuccess: onActivity,
    onError: setError,
  });

  const [content, setContent] = useState(post.content);
  const [isEdited, setIsEdited] = useState(post.is_edited);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(null); // null = not loaded yet
  const [commentCount, setCommentCount] = useState(post.comment_count ?? 0);
  const [loadingComments, setLoadingComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isOwnPost = post.author.username === currentUser;

  const loadComments = async () => {
    try {
      const data = await getComments(post.id);
      setComments(data);
      setCommentCount(countComments(data, { skipDeleted: true }));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleComments = async () => {
    const opening = !showComments;
    setShowComments(opening);
    if (opening && comments === null) {
      setLoadingComments(true);
      await loadComments();
      setLoadingComments(false);
    }
  };

  const submitComment = async e => {
    e.preventDefault();
    const text = newComment.trim();
    if (!text || submitting) return;
    setSubmitting(true);
    try {
      await createComment(post.id, text);
      setNewComment('');
      await loadComments();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const startEditing = () => {
    setDraft(content);
    setEditing(true);
  };

  const saveEdit = async e => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || saving) return;
    if (text === content) { setEditing(false); return; }
    setSaving(true);
    try {
      const updated = await updatePost(post.id, text);
      setContent(updated.content);
      setIsEdited(updated.is_edited);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post? Its comments and the karma it earned will be removed too.')) return;
    setDeleting(true);
    try {
      await deletePost(post.id);
      onDeleted();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  // Owner controls: always visible on touch screens, on hover for desktop
  const ownerBtn = `${iconButton} sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100`;

  return (
    <article className={`group ${card} animate-fade-in transition-opacity ${deleting ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="px-4 sm:px-5 pt-4 sm:pt-5 pb-2">
        <header className="flex items-center gap-3">
          <Avatar name={post.author.username} size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold truncate">{post.author.username}</span>
              {isOwnPost && <YouBadge />}
            </div>
            <div className="text-xs text-muted">
              <time dateTime={post.created_at} title={new Date(post.created_at).toLocaleString()}>
                {timeAgo(post.created_at)}
              </time>
              {isEdited && <span> · edited</span>}
            </div>
          </div>

          {isOwnPost && !editing && (
            <div className="flex -mr-2">
              <button onClick={startEditing} aria-label="Edit post" title="Edit" className={ownerBtn}>
                <PencilIcon className="w-4 h-4" />
              </button>
              <button onClick={handleDelete} aria-label="Delete post" title="Delete" className={`${ownerBtn} hover:!text-danger`}>
                {deleting ? <Spinner /> : <TrashIcon className="w-4 h-4" />}
              </button>
            </div>
          )}
        </header>

        {editing ? (
          <form onSubmit={saveEdit} className="mt-3 space-y-2">
            <textarea
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Escape') setEditing(false);
                submitOnModEnter(e);
              }}
              maxLength={MAX_LENGTH}
              rows={4}
              aria-label="Edit post"
              className={`${inputClass} px-3 py-2 text-[15px] leading-relaxed resize-y`}
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditing(false)} className={`${ghostButton} h-8 px-3`}>
                Cancel
              </button>
              <button type="submit" disabled={!draft.trim() || saving} className={`${primaryButton} h-8 px-3.5`}>
                {saving && <Spinner className="w-3.5 h-3.5" />} Save
              </button>
            </div>
          </form>
        ) : (
          <p className="mt-3 text-[15px] leading-relaxed whitespace-pre-wrap break-words">{content}</p>
        )}

        <div className="mt-3 -ml-2.5 flex items-center gap-1">
          <button
            onClick={requireAuth(toggle)}
            aria-pressed={liked}
            aria-label={liked ? 'Unlike post' : 'Like post'}
            className={`${ghostButton} ${liked ? '!text-like hover:!bg-like/10' : 'hover:!text-like'}`}
          >
            <HeartIcon filled={liked} />
            <span className="tabular-nums">{count}</span>
          </button>

          <button
            onClick={toggleComments}
            aria-expanded={showComments}
            className={`${ghostButton} ${showComments ? '!text-fg bg-subtle' : ''}`}
          >
            <ChatIcon />
            <span className="tabular-nums">{commentCount}</span>
            <span className="hidden sm:inline">{commentCount === 1 ? 'comment' : 'comments'}</span>
          </button>

          <div className="ml-auto pl-2">
            <ErrorText>{error}</ErrorText>
          </div>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-border px-4 sm:px-5 py-4 space-y-4">
          {user ? (
            <form onSubmit={submitComment} className="flex items-center gap-2.5">
              <Avatar name={user.username} size="sm" />
              <input
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={submitOnModEnter}
                maxLength={2000}
                placeholder="Add a comment…"
                aria-label="Add a comment"
                className={`${inputClass} h-9 px-3 flex-1`}
              />
              <button type="submit" disabled={!newComment.trim() || submitting} className={primaryButton}>
                {submitting ? <Spinner /> : 'Reply'}
              </button>
            </form>
          ) : (
            <p className="text-sm text-muted">
              <button onClick={() => openAuth('login')} className="font-medium text-accent hover:underline">
                Log in
              </button>{' '}
              to join the discussion.
            </p>
          )}

          {loadingComments ? (
            <div className="flex justify-center py-4 text-muted"><Spinner className="w-5 h-5" /></div>
          ) : comments?.length ? (
            <CommentTree
              comments={comments}
              postId={post.id}
              currentUser={currentUser}
              onChange={loadComments}
              onActivity={onActivity}
            />
          ) : (
            <p className="text-sm text-muted text-center py-2">No comments yet.</p>
          )}
        </div>
      )}
    </article>
  );
}
