import { avatarColor } from '../utils';

// ---------------------------------------------------------------------------
// Shared class strings
// ---------------------------------------------------------------------------

const btnBase =
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed';

export const primaryButton = `${btnBase} h-9 px-4 bg-accent text-accent-fg hover:bg-accent/90`;
export const secondaryButton = `${btnBase} h-9 px-4 border border-border bg-surface hover:bg-subtle`;
export const ghostButton = `${btnBase} h-8 px-2.5 text-muted hover:text-fg hover:bg-subtle`;
export const iconButton =
  'inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted hover:text-fg hover:bg-subtle transition-colors';

export const inputClass =
  'w-full rounded-lg border border-border bg-surface text-sm placeholder:text-muted/80 transition-colors focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20';

export const card = 'rounded-xl border border-border bg-surface';

// ---------------------------------------------------------------------------
// Components
// ---------------------------------------------------------------------------

const AVATAR_SIZES = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
  lg: 'w-10 h-10 text-sm',
};

export function Avatar({ name, size = 'md' }) {
  return (
    <div
      aria-hidden="true"
      className={`${AVATAR_SIZES[size]} ${avatarColor(name)} rounded-full flex items-center justify-center font-semibold flex-shrink-0 select-none`}
    >
      {name?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

export function YouBadge() {
  return (
    <span className="px-1.5 py-px rounded text-[10px] font-medium uppercase tracking-wide bg-accent/10 text-accent">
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

/** Small inline error line. */
export function ErrorText({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="text-xs text-danger animate-fade-in">
      {children}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Icons (Heroicons-style outlines)
// ---------------------------------------------------------------------------

function Icon({ d, className = 'w-[18px] h-[18px]', filled = false, strokeWidth = 1.8 }) {
  return (
    <svg className={className} fill={filled ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d={d} />
    </svg>
  );
}

export const HeartIcon = props => (
  <Icon {...props} d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
);
export const ChatIcon = props => (
  <Icon {...props} d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 01-.923 1.785A5.969 5.969 0 006 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337z" />
);
export const ReplyIcon = props => <Icon {...props} d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />;
export const TrashIcon = props => (
  <Icon {...props} d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
);
export const PencilIcon = props => (
  <Icon {...props} d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
);
export const ChevronIcon = props => <Icon {...props} d="M8.25 4.5l7.5 7.5-7.5 7.5" />;
export const SunIcon = props => (
  <Icon {...props} d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
);
export const MoonIcon = props => (
  <Icon {...props} d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
);
export const LogoutIcon = props => (
  <Icon {...props} d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
);
export const XIcon = props => <Icon {...props} d="M6 18L18 6M6 6l12 12" />;
