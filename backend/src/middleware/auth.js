import jwt  from 'jsonwebtoken'
import User from '../models/User.js'

// ── Verify JWT token ──────────────────────────────────────────────
export const protect = (req, res, next) => {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorised — no token' })
  }
  try {
    const token   = header.split(' ')[1]
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.userId    = decoded.id
    next()
  } catch {
    res.status(401).json({ message: 'Token invalid or expired' })
  }
}

// ── Verify user is an admin ───────────────────────────────────────
// Always use AFTER protect middleware
export const adminOnly = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId).select('isAdmin')
    if (!user || !user.isAdmin) {
      return res.status(403).json({ message: 'Access denied — admins only' })
    }
    next()
  } catch {
    res.status(500).json({ message: 'Server error checking admin status' })
  }
}
