import express from 'express'
import Order   from '../models/Order.js'
import User    from '../models/User.js'
import { protect, adminOnly } from '../middleware/auth.js'

const router = express.Router()

// All admin routes require login + isAdmin
router.use(protect, adminOnly)

// ── GET /api/admin/orders ─────────────────────────────────────────
// All orders, newest first, with customer info
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ placedAt: -1 })
    res.json(orders)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ── PATCH /api/admin/orders/:id/status ───────────────────────────
// Update a single order's status
router.patch('/orders/:id/status', async (req, res) => {
  const { status } = req.body
  const allowed    = ['pending', 'paid', 'dispatched', 'delivered', 'cancelled']

  if (!allowed.includes(status)) {
    return res.status(400).json({ message: `Invalid status. Must be one of: ${allowed.join(', ')}` })
  }

  try {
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

// ── GET /api/admin/stats ──────────────────────────────────────────
// Dashboard summary numbers
router.get('/stats', async (req, res) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      paidOrders,
      dispatchedOrders,
      deliveredOrders,
      cancelledOrders,
      totalUsers,
      revenueData,
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: 'pending' }),
      Order.countDocuments({ status: 'paid' }),
      Order.countDocuments({ status: 'dispatched' }),
      Order.countDocuments({ status: 'delivered' }),
      Order.countDocuments({ status: 'cancelled' }),
      User.countDocuments(),
      Order.aggregate([
        { $match: { status: { $in: ['paid', 'dispatched', 'delivered'] } } },
        { $group: { _id: null, total: { $sum: '$total' } } },
      ]),
    ])

    res.json({
      totalOrders,
      pendingOrders,
      paidOrders,
      dispatchedOrders,
      deliveredOrders,
      cancelledOrders,
      totalUsers,
      confirmedRevenue: revenueData[0]?.total || 0,
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
