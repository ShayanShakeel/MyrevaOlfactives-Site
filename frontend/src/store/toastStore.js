// ─────────────────────────────────────────────
//  Toast Store — Observer Pattern
//  Any component can fire a toast.
//  The ToastContainer subscribes and renders them.
// ─────────────────────────────────────────────

import { create } from 'zustand'

const useToastStore = create((set, get) => ({
  toasts: [],

  addToast: (message, type = 'success', duration = 3000) => {
    const id = `toast-${Date.now()}-${Math.random()}`
    set({ toasts: [...get().toasts, { id, message, type }] })
    setTimeout(() => get().removeToast(id), duration)
  },

  removeToast: (id) =>
    set({ toasts: get().toasts.filter((t) => t.id !== id) }),
}))

export default useToastStore
