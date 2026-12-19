import { useState } from 'react';
import { createComment, deletePost, getComments, likePost, unlikePost, updatePost } from '../api';
import { useAuth } from '../auth';
import { useFlashError, useLike } from '../hooks';
import { countComments, submitOnModEnter, timeAgo } from '../utils';
import CommentTree from './CommentTree';
import {
  Avatar, ChatIcon, ErrorText, HeartIcon, PencilIcon, Spinner, TrashIcon, YouBadge,
  inputClass, primaryButton,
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

  const ownerBtn = 'p-1.5 rounded-lg text-gray-500 transition-colors sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100';

  return (
    <article className={`group glass rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/20 ${deleting ? 'opacity-50 pointer-events-none' : ''}`}>
      <div className="p-4 sm:p-5 flex gap-3 sm:gap-4 items-start">
        <Avatar name={post.author.username} size="lg" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 min-w-0">
              <span className="font-semibold truncate">{post.author.username}</span>
              {isOwnPost && <YouBadge />}
              <time className="text-gray-500 text-sm" dateTime={post.created_at} title={new Date(post.created_at).toLocaleString()}>
                · {timeAgo(post.created_at)}
              </time>
              {isEdited && <span className="text-gray-500 text-xs italic">(edited)</span>}
            </div>

            {isOwnPost && !editing && (
              <div className="ml-auto flex gap-0.5 flex-shrink-0">
                <button onClick={startEditing} aria-label="Edit post" title="Edit" className={`${ownerBtn} hover:text-white hover:bg-white/10`}>
                  <PencilIcon className="w-4 h-4" />
                </button>
                <button onClick={handleDelete} aria-label="Delete post" title="Delete" className={`${ownerBtn} hover:text-red-400 hover:bg-red-500/10`}>
                  {deleting ? <Spinner /> : <TrashIcon className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          {editing ? (
            <form onSubmit={saveEdit} className="space-y-2 animate-fade-in">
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
                className={`${inputClass} px-3.5 py-2.5 resize-y`}
                autoFocus
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(false)} className="px-4 py-1.5 rounded-lg text-sm text-gray-300 hover:bg-white/10">
                  Cancel
                </button>
                <button type="submit" disabled={!draft.trim() || saving} className={`${primaryButton} rounded-lg px-4 py-1.5 text-sm`}>
                  {saving && <Spinner />} Save
                </button>
              </div>
            </form>
          ) : (
            <p className="text-gray-200 whitespace-pre-wrap break-words leading-relaxed">{content}</p>
          )}
        </div>
      </div>

      <div className="px-4 sm:px-5 py-3 border-t border-white/5 flex items-center gap-2">
        <button
          onClick={requireAuth(toggle)}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike post' : 'Like post'}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all active:scale-95
            ${liked
              ? 'bg-pink-500/15 text-pink-400 border-pink-500/30'
              : 'bg-white/5 text-gray-400 border-transparent hover:bg-white/10 hover:text-white'}`}
        >
          <HeartIcon filled={liked} className={`w-5 h-5 transition-transform ${liked ? 'scale-110' : ''}`} />
          <span className="font-medium tabular-nums">{count}</span>
        </button>

        <button
          onClick={toggleComments}
          aria-expanded={showComments}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all
            ${showComments
              ? 'bg-blue-500/15 text-blue-300 border-blue-500/30'
              : 'bg-white/5 text-gray-400 border-transparent hover:bg-white/10 hover:text-white'}`}
        >
          <ChatIcon />
          <span className="font-medium tabular-nums">{commentCount}</span>
          <span className="hidden sm:inline text-sm">{commentCount === 1 ? 'comment' : 'comments'}</span>
        </button>

        <div className="ml-auto">
          <ErrorText>{error}</ErrorText>
        </div>
      </div>

      {showComments && (
        <div className="border-t border-white/5 bg-black/20 animate-fade-in">
          {user ? (
            <form onSubmit={submitComment} className="p-4 border-b border-white/5 flex gap-3">
              <Avatar name={user.username} size="sm" />
              <input
                value={newComment}
                onChange={e => setNewComment(e.target.value)}
                onKeyDown={submitOnModEnter}
                maxLength={2000}
                placeholder="Write a comment..."
                aria-label="Write a comment"
                className={`${inputClass} flex-1 px-4 py-2 text-sm`}
              />
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className={`${primaryButton} px-4 py-2 text-sm min-w-[4.5rem]`}
              >
                {submitting ? <Spinner /> : 'Post'}
              </button>
            </form>
          ) : (
            <div className="p-4 border-b border-white/5 text-sm text-gray-400">
              <button onClick={() => openAuth('login')} className="text-violet-300 hover:text-violet-200 font-medium">Log in</button>
              {' '}to join the discussion.
            </div>
          )}

          <div className="p-4">
            {loadingComments ? (
              <div className="flex justify-center py-6 text-gray-500"><Spinner className="w-5 h-5" /></div>
            ) : comments?.length ? (
              <CommentTree
                comments={comments}
                postId={post.id}
                currentUser={currentUser}
                onChange={loadComments}
                onActivity={onActivity}
              />
            ) : (
              <p className="text-center py-6 text-gray-500 text-sm">No comments yet. Start the discussion!</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
