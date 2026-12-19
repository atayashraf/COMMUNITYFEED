import { avatarGradient } from '../utils';

const AVATAR_SIZES = {
  xs: 'w-6 h-6 rounded-md text-[10px]',
  sm: 'w-8 h-8 rounded-lg text-xs',
  md: 'w-10 h-10 rounded-xl text-sm',
  lg: 'w-11 h-11 rounded-xl text-base',
};

export function Avatar({ name, size = 'md' }) {
  return (
    <div
      aria-hidden="true"
      className={`${AVATAR_SIZES[size]} bg-gradient-to-br ${avatarGradient(name)} flex items-center justify-center text-white font-bold shadow-lg flex-shrink-0 select-none`}
    >
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

export function YouBadge() {
  return (
    <span className="px-1.5 py-0.5 rounded-md text-[10px] font-medium uppercase tracking-wide bg-violet-500/20 text-violet-300">
      You
    </span>
  );
}

export function Spinner({ className = 'w-4 h-4' }) {
  return (
    <svg className={`${className} animate-spin`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function Icon({ d, className = 'w-5 h-5', filled = false }) {
  return (
    <svg className={className} fill={filled ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

export const HeartIcon = props => (
  <Icon {...props} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
);
export const ChatIcon = props => (
  <Icon {...props} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
);
export const ReplyIcon = props => <Icon {...props} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />;
export const TrashIcon = props => (
  <Icon {...props} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
);
export const ChevronIcon = props => <Icon {...props} d="M9 5l7 7-7 7" />;
export const PencilIcon = props => (
  <Icon {...props} d="M15.232 5.232l3.536 3.536M9 13l6.232-6.232a2.5 2.5 0 113.536 3.536L12.536 16.536 8 17.5l1-4.5z" />
);
export const SendIcon = props => <Icon {...props} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />;

/** Small inline error line. */
export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-xs text-rose-400 animate-fade-in">
      {children}
    </p>
  );
}

export const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white font-medium hover:shadow-lg hover:shadow-violet-500/25 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400';

export const inputClass =
  'w-full bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:border-violet-500/50 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all';
