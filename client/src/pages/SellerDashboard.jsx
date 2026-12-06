import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function SellerDashboard() {
  const { token } = useAuth()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = () => {
    setLoading(true)
    api('/services/mine', { token })
      .then((d) => setServices(d.services))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const remove = async (id) => {
    if (!window.confirm('Delete this service?')) return
    try {
      await api(`/services/${id}`, { method: 'DELETE', token })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My services</h1>
        <Link
          to="/seller/services/new"
          className="flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" /> New service
        </Link>
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {loading && <p className="mt-10 text-center text-slate-500">Loading...</p>}
      {!loading && services.length === 0 && (
        <p className="mt-10 text-center text-slate-500">You haven't created any service yet.</p>
      )}

      <div className="mt-6 space-y-3">
        {services.map((s) => (
          <div key={s._id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="min-w-0">
              <Link to={`/services/${s._id}`} className="block truncate font-semibold hover:text-indigo-600">
                {s.title}
              </Link>
              <p className="text-sm text-slate-500">
                {s.category?.name} · ${s.price} · {s.deliveryDays} days
              </p>
            </div>
            <div className="flex shrink-0 gap-2">
              <Link to={`/seller/services/${s._id}/edit`} className="rounded-lg border border-slate-300 p-2 hover:bg-slate-100" aria-label="Edit">
                <Pencil className="h-4 w-4" />
              </Link>
              <button onClick={() => remove(s._id)} className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50" aria-label="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}