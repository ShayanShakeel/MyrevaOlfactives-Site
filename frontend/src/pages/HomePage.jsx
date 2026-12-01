import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import products from '../data/products'
import useCartStore from '../store/cartStore'
import useWishlistStore from '../store/wishlistStore'

// ─── Intersection Observer hook for scroll reveals ───────────────
// aboveTheFold: if true, starts visible immediately (for hero section)
function useReveal(aboveTheFold = false) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(aboveTheFold)
  useEffect(() => {
    if (aboveTheFold) {
      // Small delay so CSS transitions actually play on load
      const t = setTimeout(() => setVisible(true), 80)
      return () => clearTimeout(t)
    }
    const el = ref.current
    if (!el) return
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setVisible(true); obs.disconnect() } },
      { threshold: 0.12 }
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [aboveTheFold])
  return [ref, visible]
}

// Fade + rise, used for staged reveals
const rise = (visible, delay = 0, distance = 24) => ({
  opacity: visible ? 1 : 0,
  transform: visible ? 'none' : `translateY(${distance}px)`,
  transition: `opacity 0.8s ease ${delay}s, transform 0.8s ease ${delay}s`,
})

const featured = products.filter((p) => p.featured).slice(0, 5)
const categories = ['Homme', 'Femme', 'Unisex']
const categoryImages = {
  Homme:  products.find((p) => p.category === 'Homme')?.image,
  Femme:  products.find((p) => p.category === 'Femme')?.image,
  Unisex: products.find((p) => p.category === 'Unisex')?.image,
}
const categoryLabel = { Homme: 'For Him', Femme: 'For Her', Unisex: 'For All' }

const marqueeItems = [
  'Luxury Fragrances', '·', 'Crafted for Identity', '·',
  'Karachi, Pakistan', '·', "Inspired by the World's Finest", '·',
  'Myreva Olfactives', '·', 'Wear Your Signature', '·',
]

const HeartIcon = ({ filled }) => (
  <svg className="w-3.5 h-3.5" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
  </svg>
)

// ─── Product tile — one component for the big + small featured cards ──
function Tile({ product, large = false, style, onAdd, onWish, wished }) {
  const onSale = product.originalPrice_50ml && product.originalPrice_50ml > product.price_50ml
  return (
    <div className="group" style={style}>
      <Link to={`/product/${product.id}`} className="block relative overflow-hidden bg-sand aspect-[4/5]">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
        {large && (
          <span className="absolute top-4 left-4 bg-olive-600 text-white font-accent text-[10px] font-medium tracking-[0.16em] uppercase px-2.5 py-1">
            Featured
          </span>
        )}
        <button
          onClick={(e) => { e.preventDefault(); onWish(product) }}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 w-8 h-8 bg-white/90 hover:bg-white flex items-center justify-center transition-all duration-200
            ${wished ? 'text-olive-600' : 'text-ink-soft hover:text-olive-600 md:opacity-0 md:group-hover:opacity-100'}`}
        >
          <HeartIcon filled={wished} />
        </button>
      </Link>

      <div className="pt-4 flex items-start justify-between gap-3">
        <Link to={`/product/${product.id}`} className="min-w-0">
          <h3 className={`font-display text-ink leading-tight group-hover:text-olive-700 transition-colors ${large ? 'text-3xl' : 'text-xl'}`}>
            {product.name}
          </h3>
          <p className="font-body text-xs text-ink-muted mt-0.5 truncate">Inspired by {product.inspiration}</p>
          <div className="flex flex-wrap items-baseline gap-x-2 mt-2 whitespace-nowrap">
            <p className="font-body text-sm text-ink font-medium">Rs {product.price_50ml.toLocaleString()}</p>
            {onSale && (
              <p className="font-body text-xs text-ink-muted line-through">Rs {product.originalPrice_50ml.toLocaleString()}</p>
            )}
            <p className="font-body text-xs text-ink-muted">· 50ml</p>
          </div>
        </Link>
        <button
          onClick={() => onAdd(product)}
          aria-label={`Add ${product.name} to cart`}
          title="Add 50ml to cart"
          className="shrink-0 w-9 h-9 border border-line-strong text-ink hover:bg-olive-600 hover:border-olive-600 hover:text-white flex items-center justify-center transition-colors duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default function HomePage() {
  const addItem      = useCartStore((s) => s.addItem)
  const openCart     = useCartStore((s) => s.openCart)
  const toggleItem   = useWishlistStore((s) => s.toggleItem)
  const isWishlisted = useWishlistStore((s) => s.isWishlisted)

  const [heroRef,     heroVisible]     = useReveal(true)   // above fold — starts visible
  const [featuredRef, featuredVisible] = useReveal()
  const [catRef,      catVisible]      = useReveal()
  const [storyRef,    storyVisible]    = useReveal()
  const [ctaRef,      ctaVisible]      = useReveal()

  const handleAddToCart = (product) => {
    addItem(product, '50ml')
    openCart()
  }

  const hero = featured[0]
  const heroOnSale = hero?.originalPrice_50ml && hero.originalPrice_50ml > hero.price_50ml

  return (
    <div className="bg-canvas overflow-x-hidden">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section ref={heroRef}>
        <div className="max-w-7xl mx-auto px-6 lg:px-12 grid lg:grid-cols-2 gap-12 lg:gap-20 items-center py-14 lg:py-20 lg:min-h-[calc(100vh-4.5rem)]">

          {/* Left — copy */}
          <div>
            <p className="section-subtitle mb-8" style={rise(heroVisible, 0, 16)}>New Collection</p>

            <h1 className="font-display leading-[0.95] mb-8">
              {['Wear', 'Your', 'Signature.'].map((word, i) => (
                <span key={word} className="block" style={rise(heroVisible, 0.1 + i * 0.12, 36)}>
                  <span
                    className={i === 1 ? 'italic text-olive-600' : 'text-ink'}
                    style={{ fontSize: 'clamp(3.5rem, 8.5vw, 7rem)' }}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </h1>

            <p className="font-body text-ink-soft text-lg leading-relaxed max-w-md mb-10" style={rise(heroVisible, 0.5)}>
              Luxury fragrances inspired by the world's finest houses — crafted
              for those who believe a scent is not worn, it is lived.
            </p>

            <div className="flex flex-wrap gap-4" style={rise(heroVisible, 0.62)}>
              <Link to="/catalogue" className="btn-primary">Explore Collection</Link>
              <Link to="/catalogue?category=Homme" className="btn-secondary">Shop Homme</Link>
            </div>

            <div className="flex gap-12 mt-14 pt-8 border-t border-line max-w-md" style={{ opacity: heroVisible ? 1 : 0, transition: 'opacity 0.8s ease 0.75s' }}>
              {[{ num: `${products.length}`, label: 'Fragrances' }, { num: '2', label: 'Size Variants' }, { num: '100%', label: 'Luxury' }].map(({ num, label }) => (
                <div key={label}>
                  <p className="font-display text-4xl text-ink leading-none">{num}</p>
                  <p className="font-accent text-[11px] font-medium tracking-[0.16em] text-ink-muted uppercase mt-2">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — one poster, nothing else */}
          {hero && (
            <div style={{ opacity: heroVisible ? 1 : 0, transform: heroVisible ? 'none' : 'translateY(24px)', transition: 'opacity 1s ease 0.3s, transform 1s ease 0.3s' }}>
              <Link to={`/product/${hero.id}`} className="group block max-w-md mx-auto lg:max-w-[28rem] lg:ml-auto">
                <div className="aspect-[4/5] bg-sand overflow-hidden">
                  <img
                    src={hero.image}
                    alt={hero.name}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-end justify-between gap-4 pt-4">
                  <div>
                    <p className="font-display text-3xl text-ink leading-none">{hero.name}</p>
                    <p className="font-body text-xs text-ink-muted mt-1.5">Inspired by {hero.inspiration}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-body text-sm text-ink font-medium">Rs {hero.price_50ml.toLocaleString()}</p>
                    {heroOnSale && (
                      <p className="font-body text-xs text-ink-muted line-through">Rs {hero.originalPrice_50ml.toLocaleString()}</p>
                    )}
                  </div>
                </div>
              </Link>
            </div>
          )}
        </div>
      </section>


      {/* ══════════════════════════════════════
          MARQUEE STRIP
      ══════════════════════════════════════ */}
      <div className="bg-olive-600 py-3.5 overflow-hidden" aria-hidden="true">
        <div className="marquee-track flex gap-12 whitespace-nowrap">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((item, i) => (
            <span key={i} className="font-accent text-[11px] font-medium tracking-[0.22em] text-white/90 uppercase shrink-0">{item}</span>
          ))}
        </div>
      </div>


      {/* ══════════════════════════════════════
          FEATURED COLLECTION
      ══════════════════════════════════════ */}
      <section ref={featuredRef} className="max-w-7xl mx-auto px-6 lg:px-12 py-24">

        <div className="flex items-end justify-between flex-wrap gap-4 mb-12" style={rise(featuredVisible, 0, 24)}>
          <div>
            <p className="section-subtitle mb-3">Handpicked for you</p>
            <h2 className="section-title">Featured <em>Collection</em></h2>
          </div>
          <Link to="/catalogue" className="btn-ghost flex items-center gap-2 group">
            View all
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-6 gap-y-10">
          {featured[0] && (
            <div className="lg:col-span-6">
              <Tile
                large
                product={featured[0]}
                style={rise(featuredVisible, 0.1, 32)}
                onAdd={handleAddToCart}
                onWish={toggleItem}
                wished={isWishlisted(featured[0].id)}
              />
            </div>
          )}
          <div className="lg:col-span-6 grid grid-cols-2 gap-x-6 gap-y-10 content-start">
            {featured.slice(1, 5).map((product, idx) => (
              <Tile
                key={product.id}
                product={product}
                style={rise(featuredVisible, 0.2 + idx * 0.1, 32)}
                onAdd={handleAddToCart}
                onWish={toggleItem}
                wished={isWishlisted(product.id)}
              />
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          CATEGORIES
      ══════════════════════════════════════ */}
      <section ref={catRef} className="py-24 bg-sand">
        <div className="max-w-7xl mx-auto px-6 lg:px-12">

          <div className="text-center mb-14" style={rise(catVisible, 0, 24)}>
            <p className="section-subtitle mb-3">Discover</p>
            <h2 className="section-title">Shop by <em>Category</em></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categories.map((cat, i) => (
              <Link
                to={`/catalogue?category=${cat}`}
                key={cat}
                className="group relative block overflow-hidden aspect-[4/5] bg-line"
                style={rise(catVisible, i * 0.12, 32)}
              >
                <img
                  src={categoryImages[cat]}
                  alt={cat}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-7 text-white">
                  <p className="font-accent text-[11px] font-medium tracking-[0.22em] uppercase text-white/80 mb-1">{categoryLabel[cat]}</p>
                  <div className="flex items-end justify-between">
                    <h3 className="font-display text-5xl leading-none">{cat}</h3>
                    <span className="font-accent text-[11px] font-medium tracking-[0.16em] uppercase flex items-center gap-2 pb-1">
                      Explore
                      <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          BRAND STORY
      ══════════════════════════════════════ */}
      <section ref={storyRef} className="py-28 lg:py-36">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <p className="section-subtitle mb-8" style={rise(storyVisible, 0, 16)}>Our Philosophy</p>
          <h2
            className="font-display text-5xl md:text-6xl lg:text-7xl text-ink leading-[1.02] mb-10 [&>em]:italic [&>em]:text-olive-600"
            style={rise(storyVisible, 0.1, 28)}
          >
            Scent is not worn.<br /><em>It is lived.</em>
          </h2>
          <p className="font-body text-ink-soft text-lg leading-relaxed max-w-2xl mx-auto mb-5" style={rise(storyVisible, 0.25)}>
            At Myreva Olfactives, we believe every fragrance tells a story — of confidence,
            of memory, of who you are when no one is watching. Our collection draws from the
            world's most revered perfume houses, reinterpreted for those who refuse to blend in.
          </p>
          <p className="font-body text-ink-muted text-base leading-relaxed max-w-xl mx-auto mb-12" style={rise(storyVisible, 0.35)}>
            Crafted with precision, offered at a fraction of the price — because luxury should never be a privilege.
          </p>
          <div style={rise(storyVisible, 0.45)}>
            <Link to="/catalogue" className="btn-primary">Discover the Collection</Link>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════
          INFO STRIP
      ══════════════════════════════════════ */}
      <div className="border-y border-line">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-14 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {[
            { n: '01', title: '50ml Bottles',   desc: 'Full-size luxury. Your everyday signature, your statement piece.' },
            { n: '02', title: '3ml Testers',    desc: 'Try before you commit. Explore any fragrance at a fraction of the cost.' },
            { n: '03', title: 'Manual Payment', desc: 'Bank transfer. Simple, secure. Confirm on WhatsApp after paying.' },
          ].map(({ n, title, desc }) => (
            <div key={title}>
              <p className="font-accent text-xs font-medium tracking-[0.2em] text-olive-600 mb-3">{n}</p>
              <p className="font-display text-2xl text-ink mb-2">{title}</p>
              <p className="font-body text-sm text-ink-muted leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </div>


      {/* ══════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════ */}
      <section ref={ctaRef} className="bg-olive-600 py-24 lg:py-28">
        <div className="max-w-3xl mx-auto px-6 text-center" style={rise(ctaVisible, 0, 24)}>
          <p className="font-accent text-[11px] font-medium tracking-[0.22em] uppercase text-white/75 mb-5">Get in Touch</p>
          <h2 className="font-display text-4xl md:text-6xl text-white leading-[1.05] mb-6 [&>em]:italic [&>em]:text-olive-200">
            Questions? We're on <em>WhatsApp.</em>
          </h2>
          <p className="font-body text-white/85 text-lg mb-10 max-w-lg mx-auto leading-relaxed">
            Not sure which fragrance suits you? Message us and we'll help you find
            your perfect scent — personally.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a href="https://wa.me/923293758981" target="_blank" rel="noreferrer" className="btn-inverse gap-3">
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.013.49 3.912 1.359 5.587L0 24l6.584-1.335A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.891 0-3.659-.489-5.192-1.346l-.373-.22-3.862.784.815-3.777-.242-.389A9.957 9.957 0 012 12C2 6.478 6.478 2 12 2s10 4.478 10 10-4.478 10-10 10z"/>
              </svg>
              Message on WhatsApp
            </a>
            <Link to="/catalogue" className="btn-outline-inverse">Browse Collection</Link>
          </div>
        </div>
      </section>

      <style>{`
        @keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-33.33%); } }
        .marquee-track { animation: marquee 32s linear infinite; width: max-content; }
        @media (prefers-reduced-motion: reduce) { .marquee-track { animation: none; } }
      `}</style>
    </div>
  )
}
