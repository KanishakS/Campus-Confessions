import { CATEGORY_STYLES, formatRelativeTime } from '../constants/categories';

export default function ConfessionOfTheDay({ confession, commentCount = 0 }) {
  if (!confession) return null;

  const badgeClass =
    CATEGORY_STYLES[confession.category]?.badge ??
    'bg-slate-500/15 text-slate-300 border-slate-500/30';

  return (
    <section
      aria-label="Confession of the Day"
      className="mb-6 rounded-2xl bg-[#0E1428] border border-amber-400/50 p-5 sm:p-6 shadow-[0_12px_36px_rgba(245,158,11,0.08)] relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-amber-500/[0.06] via-transparent to-transparent"
      />

      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wide uppercase text-amber-300">
            <span>★ Confession of the Day</span>
          </span>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}
            >
              {confession.category}
            </span>
            <span className="text-xs text-slate-400">
              {formatRelativeTime(confession.created_at)}
            </span>
          </div>
        </div>

        <p className="text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
          {confession.content}
        </p>

        <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-200 font-semibold">
            <span aria-hidden="true">▲</span>
            <span>{confession.score}</span>
            <span className="font-normal text-amber-300/80">score</span>
          </span>

          <span>
            💬 {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
          </span>
        </div>
      </div>
    </section>
  );
}
