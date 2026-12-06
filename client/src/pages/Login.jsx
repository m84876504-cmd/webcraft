import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import FormInput from '../components/ui/FormInput'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email.'
    if (!form.password) e.password = 'Enter your password.'
    setErrors(e)
    setServerError('')
    if (Object.keys(e).length) return

    setSubmitting(true)
    try {
      await login(form.email, form.password)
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
        <h1 className="text-2xl font-bold">Welcome back</h1>
        <FormInput label="Email" id="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
        <FormInput label="Password" id="password" type="password" value={form.password} onChange={onChange} error={errors.password} />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Please wait...' : 'Login'}
        </button>
        {serverError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
        <p className="text-center text-sm text-slate-600">
          Don't have an account? <Link to="/register" className="font-semibold text-indigo-600">Sign up</Link>
        </p>
      </form>
    </section>
  )
}