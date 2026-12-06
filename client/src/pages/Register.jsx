import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormInput from '../components/ui/FormInput'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'buyer' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters.'
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.'
    if (form.password.length < 8) e.password = 'Password must be at least 8 characters.'
    setErrors(e)
    setServerError('')
    if (Object.keys(e).length) return

    setSubmitting(true)
    try {
      await register(form)
      navigate('/')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <form onSubmit={onSubmit} noValidate className="w-full space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <FormInput label="Full name" id="name" value={form.name} onChange={onChange} error={errors.name} />
        <FormInput label="Email" id="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
        <FormInput label="Password" id="password" type="password" value={form.password} onChange={onChange} error={errors.password} />

        <div>
          <label htmlFor="role" className="mb-1 block text-sm font-medium text-slate-700">I want to</label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={onChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="buyer">Buy services (Buyer)</option>
            <option value="seller">Sell services (Seller)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Please wait...' : 'Create account'}
        </button>
        {serverError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
        <p className="text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="font-semibold text-indigo-600">Login</Link>
        </p>
      </form>
    </section>
  )
}