import { useEffect, useState } from 'react';
import { CATEGORIES, CATEGORY_STYLES } from '../constants/categories';

const MAX_CHARS = 500;

export default function ComposerModal({ isOpen, onClose, onSubmit }) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState('Crush');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const trimmed = text.trim();
  const remaining = MAX_CHARS - text.length;

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    if (!trimmed || isSubmitting) return;

    setSubmitError('');
    setIsSubmitting(true);

    const result = await onSubmit({ content: trimmed, category });
    setIsSubmitting(false);

    if (result?.ok) {
      setText('');
      setCategory('Crush');
      onClose();
    } else if (result?.error) {
      setSubmitError(result.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="composer-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-[#070B1A]/80 backdrop-blur-sm"
      onClick={() => {
        if (!isSubmitting) onClose();
      }}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#0E1428] border border-[#1E2A4A] p-5 sm:p-6 shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2
            id="composer-title"
            className="text-lg font-bold bg-gradient-to-r from-[#A855F7] to-[#38BDF8] bg-clip-text text-transparent"
          >
            New Confession
          </h2>
          <button
            type="button"
            aria-label="Close composer"
            disabled={isSubmitting}
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/5 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="confession-input"
              className="block text-xs font-medium text-slate-400 mb-2"
            >
              Category
            </label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={isSelected}
                    disabled={isSubmitting}
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
                      isSelected
                        ? CATEGORY_STYLES[cat].activeFilter
                        : `${CATEGORY_STYLES[cat].badge} opacity-65 hover:opacity-100`
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <textarea
              id="confession-input"
              rows={5}
              maxLength={MAX_CHARS}
              value={text}
              disabled={isSubmitting}
              onChange={(e) => setText(e.target.value)}
              placeholder="Write what's on your mind..."
              autoFocus
              className="w-full rounded-xl bg-[#070B1A] border border-[#1E2A4A] p-3.5 text-sm sm:text-base text-slate-100 placeholder-slate-500 resize-none focus:outline-none focus:border-[#A855F7]/70 disabled:opacity-60"
            />
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-slate-400">Your name is never shown.</span>
              <span
                className={`tabular-nums ${
                  remaining <= 40 ? 'text-amber-300' : 'text-slate-400'
                }`}
              >
                {text.length} / {MAX_CHARS}
              </span>
            </div>
          </div>

          {submitError && (
            <div
              role="alert"
              className="rounded-xl bg-red-500/15 border border-red-500/35 px-3.5 py-2 text-xs text-red-200"
            >
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!trimmed || isSubmitting}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#A855F7] to-[#38BDF8] shadow-[0_6px_20px_rgba(168,85,247,0.35)] hover:opacity-95 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity cursor-pointer"
            >
              {isSubmitting ? 'Posting...' : 'Post anonymously'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
