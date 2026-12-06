import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/ui/StatusBadge'

export default function Orders() {
  const { user, token } = useAuth()
  const canSell = user.role === 'seller' || user.role === 'admin'
  const [tab, setTab] = useState('buyer')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    api(`/orders?as=${tab}`, { token })
      .then((d) => setOrders(d.orders))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [tab, token])

  const tabClass = (t) =>
    `rounded-lg px-4 py-2 text-sm font-semibold ${tab === t ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border border-slate-300'}`

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Orders</h1>

      {canSell && (
        <div className="mt-4 flex gap-2">
          <button className={tabClass('buyer')} onClick={() => setTab('buyer')}>My purchases</button>
          <button className={tabClass('seller')} onClick={() => setTab('seller')}>Orders received</button>
        </div>
      )}

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {loading && <p className="mt-10 text-center text-slate-500">Loading...</p>}
      {!loading && orders.length === 0 && <p className="mt-10 text-center text-slate-500">No orders yet.</p>}

      <div className="mt-6 space-y-3">
        {orders.map((o) => (
          <Link
            key={o._id}
            to={`/orders/${o._id}`}
            className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 hover:border-indigo-300"
          >
            <div className="min-w-0">
              <p className="truncate font-semibold">{o.title}</p>
              <p className="text-sm text-slate-500">
                ${o.price} · {tab === 'buyer' ? `Seller: ${o.seller?.name}` : `Buyer: ${o.buyer?.name}`} ·{' '}
                {new Date(o.createdAt).toLocaleDateString()}
              </p>
            </div>
            <StatusBadge status={o.status} />
          </Link>
        ))}
      </div>
    </section>
  )
}