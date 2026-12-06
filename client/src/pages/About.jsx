import { Link } from 'react-router-dom'
import { ShieldCheck, Users, Zap } from 'lucide-react'

const values = [
  { icon: Users, title: 'For buyers and sellers', text: 'Buyers easily find services, and sellers sell their work.' },
  { icon: ShieldCheck, title: 'Safe ordering', text: 'Every order status is tracked, and reviews can only be left on real orders.' },
  { icon: Zap, title: 'Simple process', text: 'Choose a service, send your requirements, receive the work.' },
]

export default function About() {
  return (
    <>
      <section className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <h1 className="text-4xl font-extrabold sm:text-5xl">About WebCraft</h1>
          <p className="mt-4 text-lg text-slate-300">
            WebCraft is a digital services marketplace where talented people can sell their skills
            and businesses can easily find the right service.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 rounded-2xl bg-white p-8 text-center shadow-sm">
          <h2 className="text-2xl font-bold">Our mission</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Web development, graphic design, SEO, content writing, digital marketing, mobile apps,
            3D modeling and chatbots, all in one place, with clear prices and delivery times.
          </p>
          <Link
            to="/register"
            className="mt-6 inline-block rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
          >
            Get started
          </Link>
        </div>
      </section>
    </>
  )
}