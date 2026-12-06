import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'
import StatusBadge from '../components/ui/StatusBadge'

const tabs = ['stats', 'users', 'services', 'orders', 'categories', 'reviews', 'messages']

export default function AdminDashboard() {
  const { token } = useAuth()
  const [tab, setTab] = useState('stats')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [newCat, setNewCat] = useState('')

  const load = () => {
    setData(null)
    setError('')
    api(tab === 'messages' ? '/contact' : `/admin/${tab}`, { token }).then(setData).catch((e) => setError(e.message))
  }
  useEffect(load, [tab])

  const act = async (path, method, body) => {
    setError('')
    try {
      await api(path, { method, token, body })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const addCategory = async () => {
    if (newCat.trim().length < 2) return
    await act('/categories', 'POST', { name: newCat.trim() })
    setNewCat('')
  }

  const row = 'flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-sm'
  const small = 'rounded-lg border px-3 py-1 text-xs font-semibold'

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${tab === t ? 'bg-indigo-600 text-white' : 'border border-slate-300 bg-white'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {!data && !error && <p className="mt-10 text-center text-slate-500">Loading...</p>}

      {data && tab === 'stats' && (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {Object.entries(data).map(([k, v]) => (
            <div key={k} className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs uppercase text-slate-500">{k}</p>
              <p className="mt-1 text-2xl font-bold">{k === 'volume' ? `$${v}` : v}</p>
            </div>
          ))}
        </div>
      )}

      {data && tab === 'users' && (
        <div className="mt-6 space-y-2">
          {data.users.map((u) => (
            <div key={u._id} className={row}>
              <span>{u.name} · {u.email} · <b>{u.role}</b> {!u.isActive && '(disabled)'}</span>
              {u.role !== 'admin' && (
                <button className={small} onClick={() => act(`/admin/users/${u._id}/active`, 'PATCH', { isActive: !u.isActive })}>
                  {u.isActive ? 'Disable' : 'Enable'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {data && tab === 'services' && (
        <div className="mt-6 space-y-2">
          {data.services.length === 0 && <p className="text-slate-500">No services.</p>}
          {data.services.map((s) => (
            <div key={s._id} className={row}>
              <span>{s.title} · ${s.price} · {s.seller?.name} {!s.isActive && '(disabled)'}</span>
              <button className={small} onClick={() => act(`/admin/services/${s._id}/active`, 'PATCH', { isActive: !s.isActive })}>
                {s.isActive ? 'Disable' : 'Enable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {data && tab === 'orders' && (
        <div className="mt-6 space-y-2">
          {data.orders.length === 0 && <p className="text-slate-500">No orders.</p>}
          {data.orders.map((o) => (
            <div key={o._id} className={row}>
              <span>{o.title} · ${o.price} · {o.buyer?.name} → {o.seller?.name}</span>
              <StatusBadge status={o.status} />
            </div>
          ))}
        </div>
      )}

      {data && tab === 'categories' && (
        <div className="mt-6 space-y-2">
          <div className="flex gap-2">
            <input
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="New category name"
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2"
            />
            <button onClick={addCategory} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Add</button>
          </div>
          {data.categories.map((c) => (
            <div key={c._id} className={row}>
              <span>{c.name} {!c.isActive && '(disabled)'}</span>
              <button className={small} onClick={() => act(`/admin/categories/${c._id}/active`, 'PATCH', { isActive: !c.isActive })}>
                {c.isActive ? 'Disable' : 'Enable'}
              </button>
            </div>
          ))}
        </div>
      )}

      {data && tab === 'reviews' && (
        <div className="mt-6 space-y-2">
          {data.reviews.length === 0 && <p className="text-slate-500">No reviews.</p>}
          {data.reviews.map((r) => (
            <div key={r._id} className={row}>
              <span>{r.rating} stars · {r.buyer?.name} · {r.service?.title} · {r.comment}</span>
              <button className={`${small} border-red-200 text-red-600`} onClick={() => act(`/admin/reviews/${r._id}`, 'DELETE')}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
      {data && tab === 'messages' && (
        <div className="mt-6 space-y-2">
          {data.messages.length === 0 && <p className="text-slate-500">No messages.</p>}
          {data.messages.map((m) => (
            <div key={m._id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
              <p className="font-semibold">{m.name} · {m.email}</p>
              <p className="mt-1 whitespace-pre-line text-slate-700">{m.message}</p>
              <p className="mt-1 text-xs text-slate-400">{new Date(m.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

