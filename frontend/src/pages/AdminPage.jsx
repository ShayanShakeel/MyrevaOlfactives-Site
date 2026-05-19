import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'

const STATUSES = ['pending', 'paid', 'dispatched', 'delivered', 'cancelled']

const STATUS_STYLE = {
  pending:    'border-yellow-700/50 bg-yellow-900/20 text-yellow-500',
  paid:       'border-green-700/50  bg-green-900/20  text-green-400',
  dispatched: 'border-blue-700/50   bg-blue-900/20   text-blue-400',
  delivered:  'border-gold-500/50   bg-gold-900/10   text-gold-400',
  cancelled:  'border-maroon-700/50 bg-maroon-900/20 text-maroon-400',
}

const STATUS_LABEL = {
  pending:    'Pending Payment',
  paid:       'Payment Received',
  dispatched: 'Dispatched',
  delivered:  'Delivered',
  cancelled:  'Cancelled',
}

function StatusBadge({ status }) {
  return (
    <span className={`font-accent text-[8px] tracking-[0.2em] uppercase px-2.5 py-1 border shrink-0 ${STATUS_STYLE[status] || STATUS_STYLE.pending}`}>
      {STATUS_LABEL[status] || status}
    </span>
  )
}

function StatCard({ label, value, sub, accent }) {
  return (
    <div className={`bg-dark-700 border p-5 ${accent ? 'border-gold-500/40' : 'border-silver-900'}`}>
      <p className="font-body text-[10px] text-silver-600 tracking-[0.25em] uppercase mb-2">{label}</p>
      <p className={`font-display text-3xl ${accent ? 'text-gold-400' : 'text-silver-100'}`}>{value}</p>
      {sub && <p className="font-body text-xs text-silver-700 mt-1">{sub}</p>}
    </div>
  )
}

export default function AdminPage() {
  const [orders,       setOrders]       = useState([])
  const [stats,        setStats]        = useState(null)
  const [loading,      setLoading]      = useState(true)
  const [error,        setError]        = useState('')
  const [expanded,     setExpanded]     = useState(null)
  const [updating,     setUpdating]     = useState(null)
  const [filterStatus, setFilterStatus] = useState('all')
  const [search,       setSearch]       = useState('')

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [ordersRes, statsRes] = await Promise.all([
          api.get('/admin/orders'),
          api.get('/admin/stats'),
        ])
        setOrders(ordersRes.data)
        setStats(statsRes.data)
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load admin data.')
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId)
    try {
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, { status: newStatus })
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, status: data.status } : o)))
    } catch {
      alert('Failed to update status. Please try again.')
    } finally {
      setUpdating(null)
    }
  }

  const displayed = orders.filter((o) => {
    const matchStatus = filterStatus === 'all' || o.status === filterStatus
    const q           = search.toLowerCase()
    const matchSearch = !q
      || o.orderId.toLowerCase().includes(q)
      || o.customerInfo?.name?.toLowerCase().includes(q)
      || o.customerInfo?.phone?.toLowerCase().includes(q)
      || o.customerInfo?.email?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-2 border-maroon-700 border-t-transparent rounded-full animate-spin" />
          <p className="font-body text-sm text-silver-600 tracking-wider">Loading admin panel...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-dark-900 flex items-center justify-center px-6">
        <div className="text-center">
          <p className="font-display text-3xl text-maroon-400 mb-4">Access Denied</p>
          <p className="font-body text-silver-600 text-sm mb-6">{error}</p>
          <Link to="/" className="btn-primary">Go Home</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-dark-900 min-h-screen">

      {/* Header */}
      <div className="py-14 border-b border-silver-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/4 opacity-5"
          style={{ background: 'linear-gradient(to left, #8B1A1A, transparent)' }} />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex items-center gap-2 mb-5">
            <Link to="/" className="font-body text-xs text-silver-700 hover:text-silver-400 tracking-widest uppercase transition-colors">Home</Link>
            <span className="text-silver-800 text-xs">›</span>
            <span className="font-body text-xs text-gold-500 tracking-widest uppercase">Admin</span>
          </div>
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <p className="font-accent text-[10px] tracking-[0.5em] text-gold-500 uppercase mb-3">Myreva Olfactives</p>
              <h1 className="section-title">Admin <em>Dashboard</em></h1>
              <div className="gold-divider mt-4" />
            </div>
            <p className="font-body text-xs text-silver-700 tracking-wider">
              {new Date().toLocaleDateString('en-PK', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10">

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3 mb-10">
            <div className="col-span-2">
              <StatCard label="Confirmed Revenue" value={`Rs ${stats.confirmedRevenue?.toLocaleString() || 0}`} sub="Paid + Dispatched + Delivered" accent />
            </div>
            <div className="col-span-2">
              <StatCard label="Total Orders" value={stats.totalOrders} sub={`${stats.totalUsers} registered users`} />
            </div>
            <StatCard label="Pending"    value={stats.pendingOrders}    />
            <StatCard label="Paid"       value={stats.paidOrders}       />
            <StatCard label="Dispatched" value={stats.dispatchedOrders} />
            <StatCard label="Delivered"  value={stats.deliveredOrders}  />
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-6 pb-6 border-b border-silver-900/40">
          <div className="relative flex-1 max-w-sm">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-silver-600 pointer-events-none">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 15.803a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Order ID, name, phone, email..."
              className="input-luxury pl-9 w-full text-sm" />
          </div>
          <div className="flex flex-wrap gap-2">
            {['all', ...STATUSES].map((s) => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`font-accent text-[9px] tracking-[0.2em] uppercase px-4 py-2 border transition-all duration-200 ${
                  filterStatus === s
                    ? 'bg-maroon-700 border-maroon-600 text-silver-100'
                    : 'border-silver-800 text-silver-500 hover:border-silver-600 hover:text-silver-300'
                }`}>
                {s === 'all' ? 'All' : STATUS_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        <p className="font-body text-xs text-silver-600 tracking-wider mb-5">
          Showing {displayed.length} of {orders.length} order{orders.length !== 1 ? 's' : ''}
        </p>

        {/* Orders */}
        {displayed.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-3xl text-silver-700">No orders found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {displayed.map((order) => (
              <div key={order._id} className="bg-dark-700 border border-silver-900 hover:border-silver-800 transition-colors duration-200">

                {/* Row */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5">

                  {/* Left */}
                  <div className="flex items-center gap-4">
                    <div className="flex -space-x-2 shrink-0">
                      {order.items?.slice(0, 2).map((item, i) => (
                        <div key={i} className="w-9 h-9 bg-dark-600 border border-silver-900 flex items-center justify-center" style={{ zIndex: 2 - i }}>
                          <img src={item.image} alt={item.name} className="w-6 h-6 object-contain" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <p className="font-accent text-xs tracking-[0.3em] text-gold-500">{order.orderId}</p>
                      <p className="font-body text-sm text-silver-200 mt-0.5">{order.customerInfo?.name}</p>
                      <p className="font-body text-xs text-silver-600">{order.customerInfo?.phone}</p>
                    </div>
                  </div>

                  {/* Middle */}
                  <div className="lg:text-center">
                    <p className="font-display text-xl text-silver-100">Rs {order.total?.toLocaleString()}</p>
                    <p className="font-body text-[10px] text-silver-600 mt-0.5">
                      {new Date(order.placedAt).toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>

                  {/* Right — status controls */}
                  <div className="flex items-center gap-3 flex-wrap">
                    <StatusBadge status={order.status || 'pending'} />

                    <select
                      value={order.status || 'pending'}
                      onChange={(e) => handleStatusChange(order.orderId, e.target.value)}
                      disabled={updating === order.orderId}
                      className="bg-dark-600 border border-silver-800 text-silver-300 font-body text-xs tracking-wide px-3 py-2 outline-none focus:border-maroon-700 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{STATUS_LABEL[s]}</option>
                      ))}
                    </select>

                    {updating === order.orderId && (
                      <svg className="w-4 h-4 animate-spin text-gold-500 shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    )}

                    <button onClick={() => setExpanded(expanded === order._id ? null : order._id)}
                      className="text-silver-600 hover:text-silver-300 transition-colors">
                      <svg className={`w-4 h-4 transition-transform duration-300 ${expanded === order._id ? 'rotate-180' : ''}`}
                        fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Expanded */}
                {expanded === order._id && (
                  <div className="border-t border-silver-900 p-5 animate-fade-in">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <p className="font-accent text-[9px] tracking-[0.3em] text-gold-500 uppercase mb-3">Items Ordered</p>
                        <div className="space-y-2">
                          {order.items?.map((item, i) => (
                            <div key={i} className="flex items-center gap-3">
                              <img src={item.image} alt={item.name} className="w-8 h-8 object-contain bg-dark-600 p-1" />
                              <span className="font-body text-sm text-silver-300 flex-1">{item.name}</span>
                              <span className="font-body text-xs text-silver-600">{item.size} × {item.quantity}</span>
                              <span className="font-body text-xs text-silver-400">Rs {(item.price * item.quantity).toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className="font-accent text-[9px] tracking-[0.3em] text-gold-500 uppercase mb-1">Customer Info</p>
                        {[
                          { label: 'Name',     value: order.customerInfo?.name },
                          { label: 'Email',    value: order.customerInfo?.email },
                          { label: 'Phone',    value: order.customerInfo?.phone },
                          { label: 'Shipping', value: order.customerInfo?.shippingAddress },
                        ].map(({ label, value }) => (
                          <div key={label} className="flex gap-3">
                            <span className="font-body text-[10px] text-silver-700 uppercase tracking-wider w-16 shrink-0">{label}</span>
                            <span className="font-body text-xs text-silver-400 break-words">{value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-6 mt-5 pt-4 border-t border-silver-900">
                      {[
                        { l: 'Subtotal', v: `Rs ${order.subtotal?.toLocaleString()}` },
                        { l: 'Shipping', v: order.shippingFee === 0 ? 'Free' : `Rs ${order.shippingFee?.toLocaleString()}` },
                        { l: 'Total',    v: `Rs ${order.total?.toLocaleString()} PKR`, gold: true },
                      ].map(({ l, v, gold }) => (
                        <div key={l} className="flex gap-2 items-baseline">
                          <span className="font-body text-[10px] text-silver-700 uppercase tracking-wider">{l}:</span>
                          <span className={`font-body text-sm ${gold ? 'text-gold-500 font-medium' : 'text-silver-400'}`}>{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
