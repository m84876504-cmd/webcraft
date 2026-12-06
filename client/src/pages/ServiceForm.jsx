import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import FormInput from '../components/ui/FormInput'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function ServiceForm() {
  const { id } = useParams()
  const { token } = useAuth()
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({ title: '', description: '', category: '', price: '', deliveryDays: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api('/categories').then((d) => setCategories(d.categories)).catch(() => {})
    if (id) {
      api(`/services/${id}`)
        .then(({ service: s }) =>
          setForm({
            title: s.title,
            description: s.description,
            category: s.category?._id || '',
            price: s.price,
            deliveryDays: s.deliveryDays,
          })
        )
        .catch((e) => setServerError(e.message))
    }
  }, [id])

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const onSubmit = async (ev) => {
    ev.preventDefault()
    const e = {}
    if (form.title.trim().length < 10) e.title = 'Title must be at least 10 characters.'
    if (form.description.trim().length < 30) e.description = 'Description must be at least 30 characters.'
    if (!form.category) e.category = 'Choose a category.'
    if (!(Number(form.price) >= 5)) e.price = 'Price must be at least 5.'
    if (!(Number(form.deliveryDays) >= 1)) e.deliveryDays = 'Delivery must be at least 1 day.'
    setErrors(e)
    setServerError('')
    if (Object.keys(e).length) return

    setSubmitting(true)
    try {
      await api(id ? `/services/${id}` : '/services', {
        method: id ? 'PUT' : 'POST',
        token,
        body: { ...form, price: Number(form.price), deliveryDays: Number(form.deliveryDays) },
      })
      navigate('/seller')
    } catch (err) {
      setServerError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12">
      <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold">{id ? 'Edit service' : 'Create a new service'}</h1>
        <FormInput label="Title" id="title" value={form.title} onChange={onChange} error={errors.title} />
        <FormInput label="Description" id="description" as="textarea" rows={6} value={form.description} onChange={onChange} error={errors.description} />

        <div>
          <label htmlFor="category" className="mb-1 block text-sm font-medium text-slate-700">Category</label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={onChange}
            className={`w-full rounded-lg border px-3 py-2.5 ${errors.category ? 'border-red-400' : 'border-slate-300'}`}
          >
            <option value="">Select...</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          {errors.category && <p className="mt-1 text-sm text-red-600">{errors.category}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormInput label="Price ($)" id="price" type="number" min="5" value={form.price} onChange={onChange} error={errors.price} />
          <FormInput label="Delivery (days)" id="deliveryDays" type="number" min="1" value={form.deliveryDays} onChange={onChange} error={errors.deliveryDays} />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting ? 'Please wait...' : id ? 'Save changes' : 'Create service'}
        </button>
        {serverError && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</p>}
      </form>
    </section>
  )
}