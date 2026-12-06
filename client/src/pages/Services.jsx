import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import ServiceCard from '../components/ui/ServiceCard'
import { api } from '../services/api'

export default function Services() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [data, setData] = useState({ services: [], total: 0, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [text, setText] = useState(params.get('search') || '')

  const search = params.get('search') || ''
  const category = params.get('category') || ''
  const sort = params.get('sort') || 'newest'
  const page = Number(params.get('page') || 1)

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
  }, [])

  useEffect(() => {
    setLoading(true)
    setError('')
    const q = new URLSearchParams({ sort, page })
    if (search) q.set('search', search)
    if (category) q.set('category', category)
    api(`/services?${q}`)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [search, category, sort, page])

  const update = (changes) => {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)))
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold">Services</h1>

      <div className="mt-6 flex flex-col gap-3 md:flex-row">
        <form
          onSubmit={(e) => { e.preventDefault(); update({ search: text.trim() }) }}
          className="flex flex-1 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3"
        >
          <Search className="h-5 w-5 text-slate-400" />
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Search service title"
            className="w-full bg-transparent py-3 outline-none"
          />
        </form>

        <select
          value={category}
          onChange={(e) => update({ category: e.target.value })}
          className="rounded-xl border border-slate-300 bg-white px-3 py-3"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c.slug}>{c.name}</option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => update({ sort: e.target.value })}
          className="rounded-xl border border-slate-300 bg-white px-3 py-3"
        >
          <option value="newest">Newest</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
          <option value="rating">Top rated</option>
        </select>
      </div>

      {loading && <p className="mt-10 text-center text-slate-500">Loading...</p>}
      {error && <p className="mt-10 rounded-lg bg-red-50 p-3 text-center text-red-700">{error}</p>}

      {!loading && !error && data.services.length === 0 && (
        <p className="mt-10 text-center text-slate-500">No services found.</p>
      )}

      {!loading && data.services.length > 0 && (
        <>
          <p className="mt-6 text-sm text-slate-500">{data.total} services found</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.services.map((s) => <ServiceCard key={s._id} service={s} />)}
          </div>

          {data.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => update({ page: page - 1 })}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600">Page {page} / {data.pages}</span>
              <button
                disabled={page >= data.pages}
                onClick={() => update({ page: page + 1 })}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}