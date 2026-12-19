import { CATEGORY_STYLES, formatRelativeTime } from '../constants/categories';
import CommentSection from './CommentSection';

export default function ConfessionCard({
  confession,
  userVote,
  isVoting,
  isExpanded,
  comments,
  commentCount,
  isLoadingComments,
  commentsError,
  isPostingComment,
  reportStatus,
  reportError,
  isReporting,
  onVote,
  onToggleExpand,
  onReport,
  onAddComment,
  onRetryComments,
}) {
  const badgeClass =
    CATEGORY_STYLES[confession.category]?.badge ??
    'bg-slate-500/15 text-slate-300 border-slate-500/30';

  const isUpvoted = userVote === 1;
  const isDownvoted = userVote === -1;
  const isReported =
    reportStatus === 'reported' || reportStatus === 'already_reported';

  const reportLabel =
    reportStatus === 'already_reported'
      ? 'Already reported'
      : reportStatus === 'reported'
        ? 'Reported'
        : isReporting
          ? 'Reporting...'
          : 'Report';

  return (
    <article className="rounded-2xl bg-[#0E1428] border border-[#1E2A4A] p-4 sm:p-5 shadow-[0_8px_28px_rgba(0,0,0,0.35)] transition-colors hover:border-[#2A3A64]">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}
        >
          {confession.category}
        </span>

        <span className="text-xs text-slate-400">
          {formatRelativeTime(confession.created_at)}
        </span>
      </div>

      <p className="text-slate-100 text-sm sm:text-base leading-relaxed whitespace-pre-line break-words">
        {confession.content}
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl bg-[#070B1A]/80 border border-[#1E2A4A] p-1">
          <button
            type="button"
            aria-label="Upvote confession"
            aria-pressed={isUpvoted}
            disabled={isVoting}
            onClick={() => onVote(confession.id, 1)}
            className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              isUpvoted
                ? 'bg-[#A855F7]/20 text-[#C084FC]'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
            }`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 3a.75.75 0 01.55.24l5.25 5.5a.75.75 0 11-1.1 1.02L10.75 5.62V16.25a.75.75 0 01-1.5 0V5.62L5.3 9.76a.75.75 0 01-1.1-1.02l5.25-5.5A.75.75 0 0110 3z"
                clipRule="evenodd"
              />
            </svg>
          </button>

          <span
            className={`min-w-[2rem] text-center text-xs sm:text-sm font-semibold tabular-nums ${
              isUpvoted
                ? 'text-[#C084FC]'
                : isDownvoted
                  ? 'text-rose-400'
                  : 'text-slate-200'
            }`}
          >
            {confession.score}
          </span>

          <button
            type="button"
            aria-label="Downvote confession"
            aria-pressed={isDownvoted}
            disabled={isVoting}
            onClick={() => onVote(confession.id, -1)}
            className={`p-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
              isDownvoted
                ? 'bg-rose-500/20 text-rose-400'
                : 'text-slate-400 hover:text-slate-100 hover:bg-white/5'
            }`}
          >
            <svg
              className="w-4 h-4"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M10 17a.75.75 0 01-.55-.24l-5.25-5.5a.75.75 0 111.1-1.02l3.95 4.14V3.75a.75.75 0 011.5 0v10.63l3.95-4.14a.75.75 0 111.1 1.02l-5.25 5.5A.75.75 0 0110 17z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => onToggleExpand(confession.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
              isExpanded
                ? 'bg-[#1E2A4A]/70 border-[#38BDF8]/40 text-sky-200'
                : 'bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <span>
              💬 {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
            </span>
          </button>

          <button
            type="button"
            disabled={isReported || isReporting}
            onClick={() => onReport(confession.id)}
            className={`px-2.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
              isReported
                ? 'text-amber-300/90 bg-amber-500/10 cursor-default'
                : isReporting
                  ? 'text-slate-500 cursor-not-allowed'
                  : 'text-slate-400 hover:text-red-300 hover:bg-red-500/10 cursor-pointer'
            }`}
          >
            {reportLabel}
          </button>
        </div>
      </div>

      {reportError && (
        <p className="mt-2 text-xs text-red-300 text-right">{reportError}</p>
      )}

      {isExpanded && (
        <CommentSection
          confessionId={confession.id}
          comments={comments}
          isLoading={isLoadingComments}
          errorMessage={commentsError}
          isSubmitting={isPostingComment}
          onAddComment={onAddComment}
          onRetry={onRetryComments}
        />
      )}
    </article>
  );
}
