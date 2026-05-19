// ─────────────────────────────────────────────
//  Counter Route — Sequential Order ID
//  GET /api/counter/next-order-id
//  Atomically increments the counter and returns
//  the next number. Thread-safe via findOneAndUpdate.
// ─────────────────────────────────────────────

import express  from 'express'
import mongoose from 'mongoose'

const router = express.Router()

// Inline Counter schema — simple _id / seq pair
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 },
})
const Counter =
  mongoose.models.Counter || mongoose.model('Counter', counterSchema)

// GET /api/counter/next-order-id
router.get('/next-order-id', async (req, res) => {
  try {
    const counter = await Counter.findByIdAndUpdate(
      'orderId',
      { $inc: { seq: 1 } },          // atomically add 1
      { new: true, upsert: true }     // return new value, create if missing
    )
    res.json({ orderId: `MYR-${counter.seq}` })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

export default router
