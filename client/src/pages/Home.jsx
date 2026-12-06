import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Search, ArrowRight, ShoppingCart, ThumbsUp, ShieldCheck, Zap, Star,
  Code, Palette, PenTool, Megaphone, Smartphone, TrendingUp, Box, Bot, MessageSquare, Layers,
} from 'lucide-react'
import ServiceCard from '../components/ui/ServiceCard'
import { api } from '../services/api'

const iconBySlug = {
  'web-development': Code,
  'graphic-design': Palette,
  seo: TrendingUp,
  'content-writing': PenTool,
  'digital-marketing': Megaphone,
  'mobile-apps': Smartphone,
  '3d-modeling': Box,
  'ai-chatbot': Bot,
  'chatbot-development': MessageSquare,
}

const steps = [
  { icon: Search, title: '1. Find a service', text: 'Search or browse categories to find the service you need.' },
  { icon: ShoppingCart, title: '2. Place your order', text: 'Choose a seller, send your requirements and place your order.' },
  { icon: ThumbsUp, title: '3. Receive & review', text: 'Receive the work, approve it and leave a review.' },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [categories, setCategories] = useState([])
  const [newest, setNewest] = useState([])
  const [topRated, setTopRated] = useState([])
  const navigate = useNavigate()

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
    api('/services?sort=newest&limit=3').then((d) => setNewest(d.services)).catch(() => {})
    api('/services?sort=rating&limit=3').then((d) => setTopRated(d.services)).catch(() => {})
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    const q = query.trim()
    navigate(q ? `/services?search=${encodeURIComponent(q)}` : '/services')
  }

  return (
    <>
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-6xl">
            Find the perfect <span className="text-indigo-400">digital service</span> for your business
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-300">
            Buy web development, design, writing and marketing services from talented freelancers.
          </p>
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-5 w-5 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What service are you looking for?"
                className="w-full bg-transparent py-3 text-slate-900 placeholder-slate-400 outline-none"
              />
            </div>
            <button type="submit" className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700">
              Search
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-bold">Browse by category</h2>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {categories.map((c) => {
            const Icon = iconBySlug[c.slug] || Layers
            return (
              <Link
                key={c._id}
                to={`/services?category=${c.slug}`}
                className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:border-indigo-300 hover:shadow-md"
              >
                <span className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon className="h-6 w-6" /></span>
                <span className="text-sm font-semibold text-slate-800">{c.name}</span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <h2 className="text-3xl font-bold">Newest services</h2>
            <Link to="/services" className="flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {newest.length === 0 ? (
            <p className="mt-8 text-slate-500">No services yet.</p>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {newest.map((s) => <ServiceCard key={s._id} service={s} />)}
            </div>
          )}
        </div>
      </section>

      {topRated.some((s) => s.ratingCount > 0) && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold">Top rated services</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {topRated.filter((s) => s.ratingCount > 0).map((s) => <ServiceCard key={s._id} service={s} />)}
          </div>
        </section>
      )}

      <section className="bg-slate-900 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center text-3xl font-bold">How it works</h2>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-slate-700 bg-slate-800/50 p-6 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600"><Icon className="h-6 w-6" /></span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-slate-400">{text}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-slate-300">
            <span className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-indigo-400" /> Secure ordering</span>
            <span className="flex items-center gap-2"><Zap className="h-5 w-5 text-indigo-400" /> Fast delivery</span>
            <span className="flex items-center gap-2"><Star className="h-5 w-5 text-indigo-400" /> Verified reviews</span>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-12 text-center text-white">
          <h2 className="text-3xl font-bold">Ready to start selling your skills?</h2>
          <p className="mt-2 text-indigo-100">Create a seller account and list your first service.</p>
          <Link to="/register" className="mt-6 inline-block rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 transition hover:bg-indigo-50">
            Join WebCraft
          </Link>
        </div>
      </section>
    </>
  )
}