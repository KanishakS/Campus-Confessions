export const CATEGORIES = ['Crush', 'Rant', 'Funny', 'Academic'];

export const FILTER_CATEGORIES = ['All', ...CATEGORIES];

export const CATEGORY_STYLES = {
  Crush: {
    badge: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
    activeFilter:
      'bg-pink-500/25 text-pink-200 border-pink-400/60 shadow-[0_0_12px_rgba(236,72,153,0.2)]',
  },
  Rant: {
    badge: 'bg-red-500/15 text-red-300 border-red-500/30',
    activeFilter:
      'bg-red-500/25 text-red-200 border-red-400/60 shadow-[0_0_12px_rgba(239,68,68,0.2)]',
  },
  Funny: {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    activeFilter:
      'bg-amber-500/25 text-amber-200 border-amber-400/60 shadow-[0_0_12px_rgba(245,158,11,0.2)]',
  },
  Academic: {
    badge: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    activeFilter:
      'bg-blue-500/25 text-blue-200 border-blue-400/60 shadow-[0_0_12px_rgba(59,130,246,0.2)]',
  },
};

export function formatRelativeTime(dateInput) {
  const timestamp =
    typeof dateInput === 'number' ? dateInput : new Date(dateInput).getTime();

  if (Number.isNaN(timestamp)) return 'just now';

  const diffMs = Math.max(0, Date.now() - timestamp);
  const diffMinutes = Math.floor(diffMs / 60000);

  if (diffMinutes < 1) return 'just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
