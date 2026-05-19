// ─────────────────────────────────────────────
//  SearchBar — live text search across product
//  names, inspiration, tags, and category
// ─────────────────────────────────────────────

export default function SearchBar({ value, onChange }) {
  return (
    <div className="relative w-full max-w-sm">
      {/* Search icon */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-600 pointer-events-none">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search fragrances..."
        className="
          w-full bg-dark-700 border border-silver-800
          text-silver-200 font-body font-light text-sm
          pl-9 pr-10 py-2.5 outline-none
          focus:border-maroon-700 focus:ring-1 focus:ring-maroon-700
          placeholder:text-silver-700
          transition-colors duration-200
        "
      />

      {/* Clear button */}
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-silver-600 hover:text-silver-300 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
