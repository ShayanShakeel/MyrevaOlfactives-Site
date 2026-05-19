import express from 'express'
import Order   from '../models/Order.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = express.Router()

// ── POST /api/orders — place a new order (public) ────────────────
router.post('/', async (req, res) => {
  try {
    const orderData = { ...req.body }

    // Attach user if token provided
    const header = req.headers.authorization
    if (header?.startsWith('Bearer ')) {
      try {
        const jwt     = await import('jsonwebtoken')
        const decoded = jwt.default.verify(
          header.split(' ')[1],
          process.env.JWT_SECRET
        )
        orderData.user = decoded.id
      } catch { /* guest order */ }
    }

    const order = await Order.create(orderData)
    res.status(201).json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── GET /api/orders — logged-in user's own orders ─────────────────
router.get('/', protect, async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ placedAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── GET /api/orders/all — ALL orders (admin only) ─────────────────
router.get('/all', adminOnly, async (req, res) => {
  try {
    const orders = await Order.find().sort({ placedAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── GET /api/orders/:id — single order by orderId string ──────────
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.id })
    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── PATCH /api/orders/:id/status — update order status (admin) ────
router.patch('/:id/status', adminOnly, async (req, res) => {
  try {
    const { status } = req.body
    const allowed    = ['pending', 'paid', 'dispatched', 'delivered', 'cancelled']

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Must be one of: ${allowed.join(', ')}` })
    }

    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id },
      { status },
      { new: true }
    )

    if (!order) return res.status(404).json({ message: 'Order not found' })
    res.json(order)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
