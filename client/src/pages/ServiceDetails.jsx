import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Clock, Star, User } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ServiceDetails() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const navigate = useNavigate()
  const [service, setService] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [requirements, setRequirements] = useState('')
  const [ordering, setOrdering] = useState(false)
  const [orderError, setOrderError] = useState('')

  useEffect(() => {
    setLoading(true)
    api(`/services/${id}`)
      .then((d) => setService(d.service))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
    api(`/reviews/service/${id}`).then((d) => setReviews(d.reviews)).catch(() => {})
  }, [id])

  const placeOrder = async () => {
    setOrderError('')
    setOrdering(true)
    try {
      const { order } = await api('/orders', {
        method: 'POST',
        token,
        body: { serviceId: id, requirements },
      })
      navigate(`/orders/${order._id}`)
    } catch (e) {
      setOrderError(e.message)
    } finally {
      setOrdering(false)
    }
  }

  if (loading) return <p className="py-24 text-center text-slate-500">Loading...</p>
  if (error) {
    return (
      <div className="py-24 text-center">
        <p className="text-red-700">{error}</p>
        <Link to="/services" className="mt-4 inline-block font-semibold text-indigo-600">Back to services</Link>
      </div>
    )
  }

  const isOwner = user && String(user.id) === String(service.seller?._id)

  return (
    <section className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
      <div className="lg:col-span-2">
        <Link to="/services" className="text-sm text-indigo-600">← All services</Link>
        <p className="mt-4 text-sm font-medium text-indigo-600">{service.category?.name}</p>
        <h1 className="mt-1 text-3xl font-bold">{service.title}</h1>
        <div className="mt-3 flex items-center gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-1"><User className="h-4 w-4" /> {service.seller?.name}</span>
          <span className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            {service.ratingCount > 0 ? `${service.ratingAverage.toFixed(1)} (${service.ratingCount})` : 'No reviews yet'}
          </span>
        </div>
        <h2 className="mt-8 text-xl font-semibold">About this service</h2>
        <p className="mt-2 whitespace-pre-line text-slate-700">{service.description}</p>

        <h2 className="mt-10 text-xl font-semibold">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-slate-500">No reviews yet.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-2xl border border-slate-200 bg-white p-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">{r.buyer?.name}</span>
                  <span className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`h-4 w-4 ${n <= r.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    ))}
                  </span>
                </div>
                {r.comment && <p className="mt-2 text-slate-700">{r.comment}</p>}
                <p className="mt-1 text-xs text-slate-400">{new Date(r.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-3xl font-bold">${service.price}</p>
        <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <Clock className="h-4 w-4" /> {service.deliveryDays} days delivery
        </p>

        {isOwner ? (
          <p className="mt-6 rounded-lg bg-slate-100 p-3 text-sm text-slate-600">This is your own service.</p>
        ) : !user ? (
          <Link to="/login" className="mt-6 block rounded-xl bg-indigo-600 py-3 text-center font-semibold text-white hover:bg-indigo-700">
            Log in to place an order
          </Link>
        ) : (
          <>
            <label htmlFor="req" className="mt-6 block text-sm font-medium text-slate-700">
              Your requirements
            </label>
            <textarea
              id="req"
              rows={4}
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              placeholder="Tell the seller what you need"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              onClick={placeOrder}
              disabled={ordering}
              className="mt-3 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {ordering ? 'Please wait...' : 'Order now'}
            </button>
            {orderError && <p className="mt-2 rounded-lg bg-red-50 p-2 text-sm text-red-700">{orderError}</p>}
            <p className="mt-2 text-xs text-slate-500">Payment is in test mode; no real money is charged.</p>
          </>
        )}
      </aside>
    </section>
  )
}