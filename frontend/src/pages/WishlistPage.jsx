import { Link } from 'react-router-dom'
import useWishlistStore from '../store/wishlistStore'
import useCartStore from '../store/cartStore'

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore()
  const addItem   = useCartStore((s) => s.addItem)
  const openCart  = useCartStore((s) => s.openCart)

  const moveToCart = (product) => {
    addItem(product, '50ml')
    removeItem(product.id)
    openCart()
  }

  return (
    <div className="bg-canvas min-h-screen">

      {/* Header */}
      <div className="relative py-16 border-b border-line">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex items-center gap-2 mb-6">
            <Link to="/" className="font-body text-xs text-ink-muted hover:text-ink tracking-widest uppercase transition-colors">Home</Link>
            <span className="text-ink-faint text-xs">›</span>
            <span className="font-body text-xs text-olive-600 tracking-widest uppercase">Wishlist</span>
          </div>
          <p className="section-subtitle mb-3">Saved for later</p>
          <h1 className="section-title">Your <em>Wishlist</em></h1>
          <div className="rule mt-5" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-16">

        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-6 text-center">
            <svg className="w-16 h-16 text-ink-faint" fill="none" stroke="currentColor" strokeWidth={0.8} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
            <div>
              <p className="font-display text-4xl text-ink-muted mb-2">Nothing saved yet</p>
              <p className="font-body text-ink-muted text-sm">Browse the collection and save fragrances you love.</p>
            </div>
            <Link to="/catalogue" className="btn-primary">Browse Collection</Link>
          </div>
        ) : (
          <>
            <p className="font-body text-sm text-ink-muted tracking-wider mb-8">
              {items.length} item{items.length !== 1 ? 's' : ''} saved
            </p>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {items.map((product) => (
                <div key={product.id} className="group animate-slide-up">
                  <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-sand aspect-[4/5]">
                    <img src={product.image} alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                    <span className={`absolute top-3 left-3 category-badge-${product.category.toLowerCase()}`}>
                      {product.category}
                    </span>
                    {/* Remove */}
                    <button
                      onClick={(e) => { e.preventDefault(); removeItem(product.id) }}
                      className="absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white text-ink-soft hover:text-danger flex items-center justify-center transition-colors duration-200 md:opacity-0 md:group-hover:opacity-100"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </Link>
                  <div className="pt-4">
                    <h3 className="font-display text-xl text-ink">{product.name}</h3>
                    <p className="font-body text-xs text-ink-muted mt-0.5">Inspired by {product.inspiration}</p>
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <p className="font-body text-sm text-ink font-medium">Rs {product.price_50ml?.toLocaleString()}</p>
                        {product.originalPrice_50ml && product.originalPrice_50ml > product.price_50ml && (
                          <p className="font-body text-xs text-ink-muted line-through">Rs {product.originalPrice_50ml?.toLocaleString()}</p>
                        )}
                      </div>
                      <button
                        onClick={() => moveToCart(product)}
                        className="font-body text-[11px] font-medium tracking-[0.14em] uppercase text-ink hover:text-white hover:bg-olive-600 border border-line-strong hover:border-olive-600 px-3 py-2 transition-colors duration-200"
                      >
                        → Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
