import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Star } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/ui/StatusBadge'
import ReviewForm from '../components/ui/ReviewForm'

const steps = ['pending', 'in_progress', 'delivered', 'completed']

export default function OrderDetails() {
  const { id } = useParams()
  const { user, token } = useAuth()
  const [order, setOrder] = useState(null)
  const [review, setReview] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [deliveryMessage, setDeliveryMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const loadReview = () =>
    api(`/reviews/order/${id}`, { token }).then((d) => setReview(d.review)).catch(() => {})

  useEffect(() => {
    api(`/orders/${id}`, { token })
      .then((d) => setOrder(d.order))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
    loadReview()
  }, [id, token])

  const change = async (status) => {
    setActionError('')
    setBusy(true)
    try {
      const d = await api(`/orders/${id}/status`, {
        method: 'PATCH',
        token,
        body: { status, deliveryMessage },
      })
      setOrder((o) => ({ ...o, status: d.order.status, deliveryMessage: d.order.deliveryMessage }))
    } catch (e) {
      setActionError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const pay = async () => {
    setActionError('')
    setBusy(true)
    try {
      const d = await api(`/orders/${id}/pay`, { method: 'POST', token })
      setOrder((o) => ({ ...o, paymentStatus: d.order.paymentStatus }))
    } catch (e) {
      setActionError(e.message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <p className="py-24 text-center text-slate-500">Loading...</p>
  if (error) return <p className="py-24 text-center text-red-700">{error}</p>

  const isBuyer = String(order.buyer._id) === String(user.id)
  const isSeller = String(order.seller._id) === String(user.id)
  const currentStep = steps.indexOf(order.status)
  const btn = 'rounded-xl px-4 py-2 font-semibold text-white disabled:opacity-60'

  return (
    <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <Link to="/orders" className="text-sm text-indigo-600">← All orders</Link>

      <div className="mt-4 flex items-start justify-between gap-4">
        <h1 className="text-2xl font-bold">{order.title}</h1>
        <StatusBadge status={order.status} />
      </div>

      <p className="mt-1 text-sm text-slate-500">
        ${order.price} · {order.deliveryDays} days · Buyer: {order.buyer.name} · Seller: {order.seller.name}
      </p>

      <p className="mt-1 text-sm">Payment: {order.paymentStatus === 'test_paid' ? <span className="font-semibold text-green-700">Paid (test)</span> : <span className="font-semibold text-amber-700">Unpaid</span>}</p>

      {order.status !== 'cancelled' ? (
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {steps.map((s, i) => (
            <li key={s} className="text-center">
              <div className={`mx-auto h-2 rounded-full ${i <= currentStep ? 'bg-indigo-600' : 'bg-slate-200'}`} />
              <p className={`mt-2 text-xs ${i <= currentStep ? 'font-semibold text-indigo-700' : 'text-slate-400'}`}>
                {s.replace('_', ' ')}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-8 rounded-lg bg-red-50 p-3 text-sm text-red-700">This order has been cancelled.</p>
      )}

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Buyer's requirements</h2>
        <p className="mt-2 whitespace-pre-line text-slate-700">{order.requirements || 'No requirements were provided.'}</p>
      </div>

      {order.deliveryMessage && (
        <div className="mt-4 rounded-2xl border border-violet-200 bg-violet-50 p-5">
          <h2 className="font-semibold">Seller's delivery message</h2>
          <p className="mt-2 whitespace-pre-line text-slate-700">{order.deliveryMessage}</p>
        </div>
      )}

      <div className="mt-8 space-y-3">
        {isSeller && order.status === 'pending' && (
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => change('in_progress')} className={`${btn} bg-indigo-600 hover:bg-indigo-700`}>Accept order</button>
            <button disabled={busy} onClick={() => change('cancelled')} className={`${btn} bg-red-600 hover:bg-red-700`}>Reject</button>
          </div>
        )}

        {isSeller && order.status === 'in_progress' && (
          <>
            <textarea
              rows={4}
              value={deliveryMessage}
              onChange={(e) => setDeliveryMessage(e.target.value)}
              placeholder="Describe the work or paste a link"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button disabled={busy} onClick={() => change('delivered')} className={`${btn} bg-violet-600 hover:bg-violet-700`}>Deliver work</button>
          </>
        )}

        {isBuyer && order.status === 'pending' && order.paymentStatus !== 'test_paid' && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-900">TEST MODE payment</p>
            <p className="mt-1 text-sm text-amber-800">No real money is charged. This only simulates a payment of ${order.price}.</p>
            <button disabled={busy} onClick={pay} className={`${btn} mt-3 bg-amber-600 hover:bg-amber-700`}>Pay ${order.price} (Test)</button>
          </div>
        )}

        {isBuyer && order.status === 'pending' && (
          <button disabled={busy} onClick={() => change('cancelled')} className={`${btn} bg-red-600 hover:bg-red-700`}>Cancel order</button>
        )}

        {isBuyer && order.status === 'delivered' && (
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => change('completed')} className={`${btn} bg-green-600 hover:bg-green-700`}>Approve work</button>
            <button disabled={busy} onClick={() => change('in_progress')} className={`${btn} bg-slate-600 hover:bg-slate-700`}>Request revision</button>
          </div>
        )}

        {actionError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}
      </div>

      {order.status === 'completed' && (
        <div className="mt-8">
          {review ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">Review</h2>
              <p className="mt-2 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star key={n} className={`h-5 w-5 ${n <= review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                ))}
              </p>
              {review.comment && <p className="mt-2 text-slate-700">{review.comment}</p>}
            </div>
          ) : isBuyer ? (
            <ReviewForm orderId={id} onDone={loadReview} />
          ) : (
            <p className="text-sm text-slate-500">The buyer has not left a review yet.</p>
          )}
        </div>
      )}
    </section>
  )
}