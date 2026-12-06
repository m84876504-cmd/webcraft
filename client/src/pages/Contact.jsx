import { useState } from 'react'
import { Mail, MapPin, Phone } from 'lucide-react'
import FormInput from '../components/ui/FormInput'
import { api } from '../services/api'

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')
  const [serverError, setServerError] = useState('')
  const [sending, setSending] = useState(false)

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.'
    if (form.message.trim().length < 10) e.message = 'Message must be at least 10 characters.'
    return e
  }

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    setNotice('')
    setServerError('')
    if (Object.keys(e).length) return

    setSending(true)
    try {
      const d = await api('/contact', { method: 'POST', body: form })
      setNotice(d.message)
      setForm({ name: '', email: '', message: '' })
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="text-center text-4xl font-bold">Contact us</h1>
      <p className="mt-2 text-center text-slate-600">Have a question? Write to us.</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          {[
            { icon: Mail, text: 'support@webcraft.example' },
            { icon: Phone, text: '+92 000 0000000' },
            { icon: MapPin, text: 'Pakistan' },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="rounded-lg bg-indigo-50 p-2 text-indigo-600"><Icon className="h-5 w-5" /></span>
              <span className="text-sm text-slate-700">{text}</span>
            </div>
          ))}
        </div>

        <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <FormInput label="Name" id="name" value={form.name} onChange={onChange} error={errors.name} />
          <FormInput label="Email" id="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
          <FormInput label="Message" id="message" as="textarea" rows={5} value={form.message} onChange={onChange} error={errors.message} />
          <button type="submit" disabled={sending} className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">
            {sending ? 'Sending...' : 'Send message'}
          </button>
          {notice && <p className="rounded-lg bg-green-50 p-3 text-sm text-green-800">{notice}</p>}
          {serverError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
        </form>
      </div>
    </section>
  )
}