const AVATAR_GRADIENTS = [
  'from-violet-500 to-purple-500',
  'from-blue-500 to-cyan-500',
  'from-emerald-500 to-teal-500',
  'from-orange-500 to-amber-500',
  'from-pink-500 to-rose-500',
  'from-indigo-500 to-blue-500',
  'from-green-500 to-emerald-500',
  'from-red-500 to-orange-500',
];

/** Same username => same colour everywhere in the app. */
export function avatarGradient(name = '') {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** Total number of comments in a nested tree (optionally ignoring "[deleted]" placeholders). */
export function countComments(tree = [], { skipDeleted = false } = {}) {
  return tree.reduce(
    (n, c) => n + (skipDeleted && c.is_deleted ? 0 : 1) + countComments(c.children, { skipDeleted }),
    0,
  );
}

/** Submit a form with Ctrl/Cmd + Enter. */
export function submitOnModEnter(e) {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    e.currentTarget.form?.requestSubmit();
  }
}
