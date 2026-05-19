import express       from 'express'
import mongoose      from 'mongoose'
import cors          from 'cors'
import dotenv        from 'dotenv'

import authRoutes    from './routes/auth.js'
import orderRoutes   from './routes/orders.js'
import counterRoutes from './routes/counter.js'
import adminRoutes   from './routes/admin.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 5000

app.use(cors({ origin: process.env.CLIENT_URL || '*' }))
app.use(express.json())

app.use('/api/auth',    authRoutes)
app.use('/api/orders',  orderRoutes)
app.use('/api/counter', counterRoutes)
app.use('/api/admin',   adminRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok', app: 'Myreva API' }))

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅  MongoDB connected')
    app.listen(PORT, () => console.log(`🚀  Server running on port ${PORT}`))
  })
  .catch((err) => {
    console.error('❌  MongoDB connection failed:', err.message)
    process.exit(1)
  })
