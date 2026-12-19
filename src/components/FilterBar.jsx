import { CATEGORY_STYLES, FILTER_CATEGORIES } from '../constants/categories';

export default function FilterBar({
  sortBy,
  onSortChange,
  selectedCategory,
  onCategoryChange,
}) {
  return (
    <section
      aria-label="Feed filters"
      className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
    >
      <div
        role="tablist"
        aria-label="Sort confessions"
        className="inline-flex w-fit items-center p-1 rounded-xl bg-[#0E1428] border border-[#1E2A4A]"
      >
        {[
          { id: 'latest', label: 'Latest' },
          { id: 'trending', label: 'Trending' },
        ].map((tab) => {
          const isActive = sortBy === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSortChange(tab.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#38BDF8] text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="group"
        aria-label="Filter by category"
        className="flex flex-wrap items-center gap-2"
      >
        {FILTER_CATEGORIES.map((category) => {
          const isActive = selectedCategory === category;

          let chipClass =
            'bg-[#0E1428] text-slate-300 border-[#1E2A4A] hover:border-slate-500/60 hover:text-white';

          if (isActive) {
            chipClass =
              category === 'All'
                ? 'bg-gradient-to-r from-[#A855F7]/25 to-[#38BDF8]/25 text-white border-[#A855F7]/60 shadow-[0_0_12px_rgba(168,85,247,0.2)]'
                : CATEGORY_STYLES[category].activeFilter;
          } else if (category !== 'All') {
            chipClass = `${CATEGORY_STYLES[category].badge} opacity-75 hover:opacity-100`;
          }

          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              onClick={() => onCategoryChange(category)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${chipClass}`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </section>
  );
}
