export default function FloatingConfessButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open confession composer"
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-40 inline-flex items-center gap-2 px-4 py-3 sm:px-5 sm:py-3.5 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-[#A855F7] to-[#38BDF8] shadow-[0_10px_30px_rgba(168,85,247,0.45)] hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer"
    >
      <span className="text-lg leading-none font-bold" aria-hidden="true">
        +
      </span>
      <span>Confess</span>
    </button>
  );
}
