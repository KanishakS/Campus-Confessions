export default function Header({ onLogout }) {
  return (
    <header className="pt-8 pb-6 sm:pt-10 sm:pb-8 text-center">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0E1428]/90 border border-[#1E2A4A] text-xs font-medium text-slate-300 shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-[#A855F7] to-[#38BDF8]" />
          <span>Anonymous · College only</span>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-1 rounded-full bg-[#0E1428]/90 border border-[#1E2A4A] text-xs font-medium text-slate-300 hover:text-white hover:border-[#2A3A64] transition-colors cursor-pointer"
          >
            Logout
          </button>
        )}
      </div>

      <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-[#A855F7] to-[#38BDF8] bg-clip-text text-transparent leading-tight">
        Campus Confessions
      </h1>

      <p className="mt-2.5 text-sm sm:text-base text-slate-400">
        An anonymous confession wall for our college
      </p>
    </header>
  );
}
