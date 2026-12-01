import { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import products from '../data/products'
import useCartStore from '../store/cartStore'
import useWishlistStore from '../store/wishlistStore'
import useToastStore from '../store/toastStore'
import SearchBar from '../components/catalogue/SearchBar'
import {
  SORT_STRATEGIES,
  FILTER_STRATEGIES,
  CatalogueContext,
} from '../patterns/strategies/index'

// ── Initialise the Strategy context ──────────────────────────────
const catalogueContext = new CatalogueContext(
  SORT_STRATEGIES.newest.strategy,
  FILTER_STRATEGIES.All.strategy
)

export default function CataloguePage() {
  const [searchParams]  = useSearchParams()
  const urlCategory     = searchParams.get('category') || 'All'

  const [activeFilter, setActiveFilter] = useState(urlCategory)
  const [activeSort,   setActiveSort]   = useState('newest')
  const [searchQuery,  setSearchQuery]  = useState('')
  const [displayed,    setDisplayed]    = useState(products)
  const [gridView,     setGridView]     = useState(true)
  const [sortOpen,     setSortOpen]     = useState(false)
  const sortRef = useRef(null)

  const addItem      = useCartStore((s) => s.addItem)
  const openCart     = useCartStore((s) => s.openCart)
  const toggleItem   = useWishlistStore((s) => s.toggleItem)
  const isWishlisted = useWishlistStore((s) => s.isWishlisted)
  const addToast     = useToastStore((s) => s.addToast)

  // ── Apply strategies + search whenever any filter changes ─────
  useEffect(() => {
    catalogueContext.setFilterStrategy(FILTER_STRATEGIES[activeFilter]?.strategy || FILTER_STRATEGIES.All.strategy)
    catalogueContext.setSortStrategy(SORT_STRATEGIES[activeSort].strategy)
    let result = catalogueContext.applyStrategies(products)

    // Search filter — runs after strategy filter/sort
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.inspiration.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tags?.some((t) => t.toLowerCase().includes(q))
      )
    }

    setDisplayed(result)
  }, [activeFilter, activeSort, searchQuery])

  // Sync URL category param on mount
  useEffect(() => {
    if (urlCategory && FILTER_STRATEGIES[urlCategory]) {
      setActiveFilter(urlCategory)
    }
  }, [urlCategory])

  // Close sort dropdown on outside click
  useEffect(() => {
    const handler = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) setSortOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleAddToCart = (product, e) => {
    e.preventDefault()
    addItem(product, '50ml')
    addToast(`${product.name} added to cart`, 'success')
  }

  const handleToggleWish = (product) => {
    const wasWishlisted = isWishlisted(product.id)
    toggleItem(product)
    addToast(
      wasWishlisted ? `Removed from wishlist` : `${product.name} wishlisted`,
      'wishlist'
    )
  }

  return (
    <div className="bg-canvas min-h-screen">

      {/* ── Page Header ─────────────────────────────────────── */}
      <div className="relative py-16 border-b border-line">

        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/" className="font-body text-xs text-ink-muted hover:text-ink tracking-widest uppercase transition-colors">Home</Link>
            <span className="text-ink-faint text-xs">›</span>
            <span className="font-body text-xs text-olive-600 tracking-widest uppercase">Collection</span>
          </div>
          <div className="flex items-end justify-between flex-wrap gap-6">
            <div>
              <p className="font-accent text-[10px] tracking-[0.24em] text-olive-600 uppercase mb-3">Myreva Olfactives</p>
              <h1 className="font-display text-5xl md:text-6xl text-ink leading-none [&>em]:italic [&>em]:text-olive-600">
                The <em>Collection</em>
              </h1>
              <div className="w-14 h-px bg-olive-600 mt-5" />
            </div>
            <p className="font-body text-ink-muted text-sm tracking-wider">
              {displayed.length} fragrance{displayed.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-10 pb-24">

        {/* ── Controls Bar ──────────────────────────────────── */}
        <div className="flex flex-col gap-5 mb-10 pb-8 border-b border-line">

          {/* Row 1 — Search + Grid toggle */}
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />

            <div className="flex items-center gap-4">
              {/* Sort Dropdown */}
              <div className="relative" ref={sortRef}>
                <button
                  onClick={() => setSortOpen(!sortOpen)}
                  className="flex items-center gap-3 border border-line-strong hover:border-olive-600 px-4 py-2.5 transition-colors duration-200 group"
                >
                  <span className="font-body text-xs text-ink-soft tracking-[0.15em] uppercase group-hover:text-ink transition-colors">
                    {SORT_STRATEGIES[activeSort].label}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 text-ink-muted transition-transform duration-200 ${sortOpen ? 'rotate-180' : ''}`}
                    fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                  </svg>
                </button>

                {sortOpen && (
                  <div className="absolute right-0 top-full mt-1 w-52 bg-surface border border-line-strong z-30 shadow-soft animate-fade-in">
                    {Object.entries(SORT_STRATEGIES).map(([key, { label }]) => (
                      <button
                        key={key}
                        onClick={() => { setActiveSort(key); setSortOpen(false) }}
                        className={`w-full text-left px-4 py-3 font-body text-xs tracking-[0.15em] uppercase transition-colors duration-150 ${
                          activeSort === key
                            ? 'text-olive-700 bg-olive-50'
                            : 'text-ink-soft hover:text-ink hover:bg-sand'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Grid / List toggle */}
              <div className="flex border border-line-strong">
                <button
                  onClick={() => setGridView(true)}
                  className={`p-2.5 transition-colors duration-200 ${gridView ? 'bg-olive-600 text-white' : 'text-ink-muted hover:text-ink'}`}
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="7" height="7" rx="0.5"/>
                    <rect x="14" y="3" width="7" height="7" rx="0.5"/>
                    <rect x="3" y="14" width="7" height="7" rx="0.5"/>
                    <rect x="14" y="14" width="7" height="7" rx="0.5"/>
                  </svg>
                </button>
                <button
                  onClick={() => setGridView(false)}
                  className={`p-2.5 transition-colors duration-200 ${!gridView ? 'bg-olive-600 text-white' : 'text-ink-muted hover:text-ink'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Row 2 — Category filter pills */}
          <div className="flex flex-wrap gap-2">
            {Object.keys(FILTER_STRATEGIES).map((key) => (
              <button
                key={key}
                onClick={() => setActiveFilter(key)}
                className={`font-accent text-[11px] font-medium tracking-[0.16em] uppercase px-5 py-2 border transition-colors duration-200 ${
                  activeFilter === key
                    ? 'bg-olive-600 border-olive-600 text-white'
                    : 'bg-transparent border-line-strong text-ink-soft hover:border-olive-600 hover:text-ink'
                }`}
              >
                {FILTER_STRATEGIES[key].label}
              </button>
            ))}

            {/* Active search indicator */}
            {searchQuery && (
              <div className="flex items-center gap-2 px-3 py-2 border border-olive-600/40 bg-olive-600/5">
                <span className="font-body text-[10px] text-olive-600 tracking-wider">
                  "{searchQuery}"
                </span>
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-olive-600 hover:text-olive-700 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Product Grid ───────────────────────────────────── */}
        {displayed.length === 0 ? (
          <div className="text-center py-32">
            <p className="font-display text-4xl text-ink-muted mb-3">No fragrances found</p>
            <p className="font-body text-ink-muted text-sm mb-6">
              {searchQuery
                ? `No results for "${searchQuery}" — try a different search`
                : 'Try a different filter'}
            </p>
            <button
              onClick={() => { setSearchQuery(''); setActiveFilter('All') }}
              className="btn-secondary text-xs px-6 py-2"
            >
              Clear Filters
            </button>
          </div>
        ) : gridView ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-5">
            {displayed.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                idx={idx}
                onAddToCart={handleAddToCart}
                onToggleWish={() => handleToggleWish(product)}
                wishlisted={isWishlisted(product.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {displayed.map((product) => (
              <ProductRow
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onToggleWish={() => handleToggleWish(product)}
                wishlisted={isWishlisted(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ════════════════════════════════════════
   PRODUCT CARD — Grid View
════════════════════════════════════════ */
function ProductCard({ product, idx, onAddToCart, onToggleWish, wishlisted }) {
  const delay  = (idx % 8) * 0.06
  const onSale = product.originalPrice_50ml && product.originalPrice_50ml > product.price_50ml

  return (
    <div
      className="group relative animate-slide-up"
      style={{ animationDelay: `${delay}s`, animationFillMode: 'both' }}
    >
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-sand aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />

        {/* Wishlist — always visible on touch, revealed on hover on desktop */}
        <button
          onClick={(e) => { e.preventDefault(); onToggleWish() }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white flex items-center justify-center transition-all duration-200
            ${wishlisted
              ? 'text-olive-600'
              : 'text-ink-soft hover:text-olive-600 md:opacity-0 md:group-hover:opacity-100'
            }`}
        >
          <svg className="w-3.5 h-3.5" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
        </button>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1">
          <span className={`category-badge-${product.category.toLowerCase()}`}>
            {product.category}
          </span>
          {onSale && (
            <span className="font-accent text-[10px] font-medium tracking-[0.16em] uppercase px-2.5 py-1 bg-olive-600 text-white">
              Sale
            </span>
          )}
        </div>
      </Link>

      <div className="pt-4">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/product/${product.id}`} className="min-w-0">
            <h3 className="font-display text-xl text-ink leading-tight group-hover:text-olive-700 transition-colors duration-200">
              {product.name}
            </h3>
            <p className="font-body text-xs text-ink-muted mt-0.5 truncate">
              Inspired by {product.inspiration}
            </p>
          </Link>
          <button
            onClick={(e) => onAddToCart(product, e)}
            aria-label={`Add ${product.name} to cart`}
            title="Add 50ml to cart"
            className="shrink-0 w-9 h-9 border border-line-strong text-ink hover:bg-olive-600 hover:border-olive-600 hover:text-white flex items-center justify-center transition-colors duration-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
          </button>
        </div>

        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mt-2 whitespace-nowrap">
          <p className="font-body text-sm text-ink font-medium">Rs {product.price_50ml.toLocaleString()}</p>
          {onSale && (
            <p className="font-body text-xs text-ink-muted line-through">Rs {product.originalPrice_50ml.toLocaleString()}</p>
          )}
          <p className="font-body text-xs text-ink-muted w-full sm:w-auto sm:ml-auto">3ml · Rs {product.price_3ml.toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════
   PRODUCT ROW — List View
════════════════════════════════════════ */
function ProductRow({ product, onAddToCart, onToggleWish, wishlisted }) {
  return (
    <div className="group flex gap-5 bg-surface border border-line hover:border-line-strong transition-colors duration-300 p-4">
      <Link to={`/product/${product.id}`} className="shrink-0 w-20 h-20 bg-sand flex items-center justify-center overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className={`category-badge-${product.category.toLowerCase()} text-[8px]`}>
              {product.category}
            </span>
            {product.originalPrice_50ml && product.originalPrice_50ml > product.price_50ml && (
              <span className="font-accent text-[10px] font-medium tracking-[0.16em] uppercase px-2 py-0.5 bg-olive-600 text-white">
                Sale
              </span>
            )}
          </div>
          <Link to={`/product/${product.id}`}>
            <h3 className="font-display text-xl text-ink hover:text-olive-700 transition-colors">{product.name}</h3>
          </Link>
          <p className="font-body text-xs text-ink-muted italic mt-0.5">Inspired by {product.inspiration}</p>
          <p className="font-body text-xs text-ink-muted mt-1 leading-relaxed line-clamp-1">{product.description}</p>
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="text-right">
            <div className="flex items-baseline gap-2 justify-end">
              <p className="font-display text-lg text-ink">Rs {product.price_50ml.toLocaleString()}</p>
              {product.originalPrice_50ml && product.originalPrice_50ml > product.price_50ml && (
                <p className="font-body text-xs text-ink-muted line-through">Rs {product.originalPrice_50ml.toLocaleString()}</p>
              )}
            </div>
            <p className="font-body text-[10px] text-ink-muted tracking-wider">3ml — Rs {product.price_3ml.toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={(e) => onAddToCart(product, e)}
              className="btn-primary py-2 px-4 text-[10px] whitespace-nowrap"
            >
              Add to Cart
            </button>
            <button
              onClick={(e) => { e.preventDefault(); onToggleWish() }}
              className={`w-9 h-9 border flex items-center justify-center transition-colors duration-200 ${
                wishlisted ? 'border-olive-600 text-olive-600' : 'border-line-strong text-ink-muted hover:border-olive-600 hover:text-olive-700'
              }`}
            >
              <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
