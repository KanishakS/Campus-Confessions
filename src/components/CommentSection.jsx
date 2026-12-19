import { useState } from 'react';
import { formatRelativeTime } from '../constants/categories';

export default function CommentSection({
  confessionId,
  comments,
  isLoading,
  errorMessage,
  isSubmitting,
  onAddComment,
  onRetry,
}) {
  const [draft, setDraft] = useState('');
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isSubmitting) return;

    setSubmitError('');
    const result = await onAddComment(confessionId, trimmed);
    if (result?.ok) {
      setDraft('');
    } else if (result?.error) {
      setSubmitError(result.error);
    }
  };

  return (
    <div className="mt-4 pt-4 border-t border-[#1E2A4A]/90">
      {isLoading ? (
        <p className="text-xs text-slate-400 mb-3 animate-pulse">
          Loading comments...
        </p>
      ) : errorMessage ? (
        <div className="mb-3 flex items-center justify-between gap-2 rounded-xl bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-200">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => onRetry(confessionId)}
            className="shrink-0 font-semibold text-red-100 underline hover:text-white cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : comments.length === 0 ? (
        <p className="text-xs text-slate-500 mb-3">
          No comments yet. Be the first to reply anonymously.
        </p>
      ) : (
        <ul className="space-y-2.5 mb-3.5">
          {comments.map((comment) => (
            <li
              key={comment.id}
              className="rounded-xl bg-[#070B1A]/75 border border-[#1E2A4A]/70 px-3.5 py-2.5"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-purple-300">
                  Anon {comment.anon_index}
                </span>
                <span className="text-[11px] text-slate-500">
                  {formatRelativeTime(comment.created_at)}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed whitespace-pre-line break-words">
                {comment.content}
              </p>
            </li>
          ))}
        </ul>
      )}

      {submitError && (
        <p className="mb-2 text-xs text-red-300">{submitError}</p>
      )}

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={300}
          disabled={isSubmitting}
          placeholder="Add an anonymous comment..."
          aria-label="Add an anonymous comment"
          className="min-w-0 flex-1 rounded-xl bg-[#070B1A] border border-[#1E2A4A] px-3 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-[#A855F7]/70 disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isSubmitting}
          className="shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#A855F7] to-[#38BDF8] hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity cursor-pointer"
        >
          {isSubmitting ? 'Posting...' : 'Post'}
        </button>
      </form>
    </div>
  );
}
