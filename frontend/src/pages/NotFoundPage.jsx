import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center px-6 relative overflow-hidden">

      <div className="relative z-10 text-center max-w-lg">
        <p className="font-accent text-[10px] tracking-[0.24em] text-olive-600 uppercase mb-4">404 · Page Not Found</p>
        <h1 className="font-display text-5xl md:text-6xl text-ink leading-tight mb-6">
          Lost in the <em className="italic text-olive-600">mist</em>
        </h1>
        <p className="font-body text-ink-soft text-base leading-relaxed mb-10">
          The page you're looking for doesn't exist — but our collection does.
          Let's get you back to something that smells good.
        </p>

        <div className="flex flex-wrap gap-4 justify-center">
          <Link to="/" className="btn-primary">Back to Home</Link>
          <Link to="/catalogue" className="btn-secondary">Browse Collection</Link>
        </div>

      </div>
    </div>
  )
}
