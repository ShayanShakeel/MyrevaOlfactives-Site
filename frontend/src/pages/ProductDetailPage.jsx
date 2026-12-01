import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import products from '../data/products'
import useCartStore from '../store/cartStore'
import useWishlistStore from '../store/wishlistStore'
import useToastStore from '../store/toastStore'

export default function ProductDetailPage() {
  const { id }    = useParams()
  const navigate  = useNavigate()
  const product   = products.find((p) => p.id === parseInt(id))

  const [selectedSize, setSelectedSize] = useState('50ml')
  const [qty,          setQty]          = useState(1)
  const [added,        setAdded]        = useState(false)
  const [activeTab,    setActiveTab]    = useState('description')

  const addItem      = useCartStore((s) => s.addItem)
  const openCart     = useCartStore((s) => s.openCart)
  const toggleItem   = useWishlistStore((s) => s.toggleItem)
  const isWishlisted = useWishlistStore((s) => s.isWishlisted)
  const addToast     = useToastStore((s) => s.addToast)

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6">
        <p className="font-display text-4xl text-ink-muted">Fragrance not found</p>
        <Link to="/catalogue" className="btn-primary">Back to Collection</Link>
      </div>
    )
  }

  const price         = selectedSize === '50ml' ? product.price_50ml : product.price_3ml
  const originalPrice = selectedSize === '50ml' ? product.originalPrice_50ml : null
  const onSale        = originalPrice && originalPrice > price
  const savings       = onSale ? originalPrice - price : 0
  const related       = products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 3)
  const wishlisted    = isWishlisted(product.id)

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) addItem(product, selectedSize)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
    openCart()
    addToast(`${product.name} (${selectedSize}) added to cart`, 'success')
  }

  const handleBuyNow = () => {
    for (let i = 0; i < qty; i++) addItem(product, selectedSize)
    navigate('/checkout')
  }

  const handleWishlist = () => {
    const wasWishlisted = isWishlisted(product.id)
    toggleItem(product)
    addToast(
      wasWishlisted ? 'Removed from wishlist' : `${product.name} saved to wishlist`,
      'wishlist'
    )
  }

  return (
    <div className="bg-canvas min-h-screen">

      {/* ── Breadcrumb ─────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 pt-8">
        <div className="flex items-center gap-2">
          <Link to="/"          className="font-body text-xs text-ink-muted hover:text-ink tracking-widest uppercase transition-colors">Home</Link>
          <span className="text-ink-faint text-xs">›</span>
          <Link to="/catalogue" className="font-body text-xs text-ink-muted hover:text-ink tracking-widest uppercase transition-colors">Collection</Link>
          <span className="text-ink-faint text-xs">›</span>
          <span className="font-body text-xs text-olive-600 tracking-widest uppercase">{product.name}</span>
        </div>
      </div>

      {/* ── Main Layout ────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
        <div className="grid lg:grid-cols-2 gap-16 items-start">

          {/* ── Left: Image ───────────────────────── */}
          <div className="relative lg:sticky lg:top-24">
            <div className="relative bg-sand aspect-[4/5] overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {onSale && (
                <div className="absolute top-4 left-4 bg-olive-600 px-3 py-1.5">
                  <span className="font-accent text-[10px] font-medium tracking-[0.16em] text-white uppercase">
                    Save Rs {savings.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ── Right: Info ───────────────────────── */}
          <div className="lg:pt-2">

            {/* Wishlist row */}
            <div className="flex items-center justify-between mb-4">
              <span className={`category-badge-${product.category.toLowerCase()}`}>{product.category}</span>
              <button
                onClick={handleWishlist}
                className={`flex items-center gap-2 font-body text-xs tracking-[0.2em] uppercase transition-colors duration-200 ${
                  wishlisted ? 'text-olive-600' : 'text-ink-muted hover:text-olive-700'
                }`}
              >
                <svg className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                </svg>
                {wishlisted ? 'Wishlisted' : 'Save'}
              </button>
            </div>

            <h1 className="font-display text-5xl md:text-6xl text-ink leading-none mb-2">{product.name}</h1>
            <p className="font-body text-sm text-ink-muted italic tracking-wide mb-5">Inspired by {product.inspiration}</p>

            <div className="w-10 h-px bg-olive-600 mb-6" />

            {/* Size Selection */}
            <div className="mb-6">
              <p className="font-accent text-[10px] tracking-[0.22em] text-ink-soft uppercase mb-3">Select Size</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedSize('50ml')}
                  className={`flex-1 py-4 px-4 border transition-all duration-300 text-left ${
                    selectedSize === '50ml' ? 'bg-olive-50 border-olive-600' : 'border-line-strong hover:border-olive-600'
                  }`}
                >
                  <span className="block font-accent text-[10px] tracking-[0.2em] uppercase mb-1.5 text-ink-soft">50ml — Full Size</span>
                  <div className="flex items-baseline gap-2">
                    <span className={`font-display text-xl ${selectedSize === '50ml' ? 'text-olive-600' : 'text-ink'}`}>
                      Rs {product.price_50ml.toLocaleString()}
                    </span>
                    {product.originalPrice_50ml && (
                      <span className="font-body text-xs text-ink-muted line-through">
                        Rs {product.originalPrice_50ml.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {onSale && selectedSize === '50ml' && (
                    <span className="block font-body text-[11px] text-olive-700 tracking-wider mt-1">
                      You save Rs {savings.toLocaleString()}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setSelectedSize('3ml')}
                  className={`flex-1 py-4 px-4 border transition-all duration-300 text-left ${
                    selectedSize === '3ml' ? 'bg-olive-50 border-olive-600' : 'border-line-strong hover:border-olive-600'
                  }`}
                >
                  <span className="block font-accent text-[10px] tracking-[0.2em] uppercase mb-1.5 text-ink-soft">3ml — Tester</span>
                  <span className={`font-display text-xl ${selectedSize === '3ml' ? 'text-olive-600' : 'text-ink'}`}>
                    Rs {product.price_3ml.toLocaleString()}
                  </span>
                  <span className="block font-body text-[9px] text-ink-muted tracking-wider mt-1">Try before full size</span>
                </button>
              </div>
            </div>

            {/* Quantity */}
            <div className="mb-7">
              <p className="font-accent text-[10px] tracking-[0.22em] text-ink-soft uppercase mb-3">Quantity</p>
              <div className="flex items-center gap-5">
                <div className="flex items-center border border-line-strong">
                  <button onClick={() => setQty(Math.max(1, qty - 1))}
                    className="w-11 h-11 text-ink-soft hover:text-ink hover:bg-sand transition-colors flex items-center justify-center text-lg">−</button>
                  <span className="w-10 text-center font-body text-sm text-ink">{qty}</span>
                  <button onClick={() => setQty(qty + 1)}
                    className="w-11 h-11 text-ink-soft hover:text-ink hover:bg-sand transition-colors flex items-center justify-center text-lg">+</button>
                </div>
                <div>
                  <span className="font-display text-2xl text-olive-600">Rs {(price * qty).toLocaleString()}</span>
                  {qty > 1 && <span className="font-body text-xs text-ink-muted ml-2">({qty} × Rs {price.toLocaleString()})</span>}
                </div>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex gap-3 mb-5">
              <button
                onClick={handleAddToCart}
                className={`flex-1 py-4 font-body font-medium tracking-widest uppercase text-xs transition-all duration-400 border ${
                  added ? 'bg-transparent border-olive-600 text-olive-600' : 'btn-primary'
                }`}
              >
                {added ? '✓ Added to Cart' : 'Add to Cart'}
              </button>
              <button onClick={handleBuyNow} className="flex-1 py-4 btn-secondary text-xs">
                Buy Now
              </button>
            </div>

            <p className="font-body text-xs text-ink-muted text-center tracking-wide mb-8">
              Pay via bank transfer after checkout · Confirm on WhatsApp
            </p>

            {/* Tabs */}
            <div className="border-t border-line">
              <div className="flex border-b border-line">
                {[
                  { key: 'description', label: 'Description' },
                  { key: 'notes',       label: 'Fragrance Notes' },
                  { key: 'highlights',  label: "Why You'll Love It" },
                ]
                  // hide the notes tab for products that don't have notes yet
                  .filter((t) => t.key !== 'notes' || ['top', 'heart', 'base'].some((k) => product.notes?.[k]))
                  .map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setActiveTab(key)}
                    className={`flex-1 py-3 font-accent text-[10px] font-medium tracking-[0.18em] uppercase transition-all duration-200 border-b-2 -mb-px ${
                      activeTab === key ? 'border-olive-600 text-olive-600' : 'border-transparent text-ink-muted hover:text-ink'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="pt-6 pb-2 min-h-[140px]">
                {activeTab === 'description' && (
                  <div className="animate-fade-in">
                    <p className="font-body text-ink-soft text-sm leading-relaxed mb-4">{product.description}</p>
                    {product.tagline && (
                      <p className="font-display text-base text-ink-soft italic leading-relaxed">"{product.tagline}"</p>
                    )}
                    <div className="flex flex-wrap gap-2 mt-5">
                      {product.tags?.map((tag) => (
                        <span key={tag} className="font-body text-[9px] tracking-[0.2em] uppercase text-ink-muted border border-line-strong px-3 py-1">{tag}</span>
                      ))}
                    </div>
                  </div>
                )}
                {activeTab === 'notes' && (
                  <div className="animate-fade-in space-y-5">
                    {[
                      { label: 'Top Notes',   value: product.notes?.top },
                      { label: 'Heart Notes', value: product.notes?.heart },
                      { label: 'Base Notes',  value: product.notes?.base },
                    ].filter((n) => n.value).map(({ label, value }) => (
                      <div key={label} className="flex gap-4">
                        <div className="w-px self-stretch bg-olive-300 shrink-0" />
                        <div>
                          <p className="font-accent text-[10px] font-medium tracking-[0.2em] text-olive-600 uppercase mb-1">{label}</p>
                          <p className="font-body text-sm text-ink-soft leading-relaxed">{value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                {activeTab === 'highlights' && (
                  <div className="animate-fade-in space-y-3">
                    {product.highlights?.map((h, i) => (
                      <div key={i} className="flex items-start gap-3">
                        <span className="w-1.5 h-1.5 rounded-full bg-olive-600 mt-2 shrink-0" />
                        <p className="font-body text-sm text-ink-soft leading-relaxed">{h}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Trust strip */}
            <div className="border-t border-line mt-4 pt-5 grid grid-cols-3 gap-4 text-center">
              {[
                { label: 'Authentic Inspired' },
                { label: 'Secure Ordering' },
                { label: 'Karachi Delivery' },
              ].map(({ label }) => (
                <div key={label} className="flex flex-col items-center">
                  <span className="font-body text-[9px] tracking-[0.15em] text-ink-muted uppercase">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="border-t border-line mt-8 py-16 bg-sand">
          <div className="max-w-7xl mx-auto px-6 lg:px-12">
            <div className="mb-10">
              <p className="section-subtitle mb-2">More like this</p>
              <h2 className="font-display text-3xl text-ink [&>em]:italic [&>em]:text-olive-600">You may also <em>like</em></h2>
              <div className="rule mt-3" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map((p) => (
                <Link to={`/product/${p.id}`} key={p.id}
                  className="group block"
                  onClick={() => { setSelectedSize('50ml'); setQty(1); setActiveTab('description') }}>
                  <div className="bg-sand aspect-[4/5] overflow-hidden relative">
                    <img src={p.image} alt={p.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    {p.originalPrice_50ml && p.originalPrice_50ml > p.price_50ml && (
                      <div className="absolute top-3 left-3 bg-olive-600 px-2.5 py-1">
                        <span className="font-accent text-[10px] font-medium tracking-[0.16em] text-white uppercase">Sale</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-4">
                    <span className={`category-badge-${p.category.toLowerCase()} text-[8px] mb-2 inline-block`}>{p.category}</span>
                    <h3 className="font-display text-xl text-ink group-hover:text-olive-700 transition-colors">{p.name}</h3>
                    <p className="font-body text-xs text-ink-muted italic mt-0.5">Inspired by {p.inspiration}</p>
                    <div className="flex items-baseline gap-2 mt-2">
                      <p className="font-body text-sm text-olive-600">Rs {p.price_50ml.toLocaleString()}</p>
                      {p.originalPrice_50ml && p.originalPrice_50ml > p.price_50ml && (
                        <p className="font-body text-xs text-ink-muted line-through">Rs {p.originalPrice_50ml.toLocaleString()}</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
