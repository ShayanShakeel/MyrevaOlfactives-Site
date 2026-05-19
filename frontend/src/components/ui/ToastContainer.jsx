// ─────────────────────────────────────────────
//  ToastContainer — subscribes to toastStore
//  Renders floating notifications top-right
// ─────────────────────────────────────────────

import useToastStore from '../../store/toastStore'

const icons = {
  success: (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  ),
  error: (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
    </svg>
  ),
  wishlist: (
    <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 24 24">
      <path d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
  ),
}

const styles = {
  success: 'border-gold-500/60 bg-dark-700 text-gold-400',
  error:   'border-maroon-600 bg-dark-700 text-maroon-400',
  info:    'border-silver-700 bg-dark-700 text-silver-300',
  wishlist:'border-gold-500/60 bg-dark-700 text-gold-400',
}

export default function ToastContainer() {
  const { toasts, removeToast } = useToastStore()

  if (toasts.length === 0) return null

  return (
    <div className="fixed top-20 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`
            flex items-center gap-3 px-4 py-3 border
            font-body text-sm tracking-wide
            shadow-luxury min-w-[220px] max-w-xs
            pointer-events-auto cursor-pointer
            animate-slide-in-right
            ${styles[toast.type] || styles.info}
          `}
          onClick={() => removeToast(toast.id)}
        >
          {icons[toast.type] || icons.info}
          <span className="flex-1">{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
