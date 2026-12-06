import { useState } from 'react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user, token, setUser } = useAuth()
  const [name, setName] = useState(user.name)
  const [nameMsg, setNameMsg] = useState({ type: '', text: '' })
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)

  const box = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'
  const input = 'mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-500'
  const msgClass = (m) => (m.type === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700')

  const saveName = async (e) => {
    e.preventDefault()
    setNameMsg({ type: '', text: '' })
    if (name.trim().length < 2) return setNameMsg({ type: 'err', text: 'Name must be at least 2 characters.' })
    setBusy(true)
    try {
      const d = await api('/profile', { method: 'PATCH', token, body: { name } })
      setUser((u) => ({ ...u, name: d.user.name }))
      setNameMsg({ type: 'ok', text: 'Name updated.' })
    } catch (err) {
      setNameMsg({ type: 'err', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  const savePassword = async (e) => {
    e.preventDefault()
    setPwMsg({ type: '', text: '' })
    if (pw.newPassword.length < 8) return setPwMsg({ type: 'err', text: 'New password must be at least 8 characters.' })
    if (pw.newPassword !== pw.confirm) return setPwMsg({ type: 'err', text: 'Passwords do not match.' })
    setBusy(true)
    try {
      await api('/profile/password', {
        method: 'PATCH',
        token,
        body: { currentPassword: pw.currentPassword, newPassword: pw.newPassword },
      })
      setPw({ currentPassword: '', newPassword: '', confirm: '' })
      setPwMsg({ type: 'ok', text: 'Password changed.' })
    } catch (err) {
      setPwMsg({ type: 'err', text: err.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mx-auto max-w-xl space-y-6 px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold">Profile</h1>

      <form onSubmit={saveName} className={box}>
        <h2 className="font-semibold">Account</h2>
        <p className="mt-1 text-sm text-slate-500">{user.email} · {user.role}</p>
        <label htmlFor="name" className="mt-4 block text-sm font-medium text-slate-700">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} className={input} />
        <button disabled={busy} className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">Save name</button>
        {nameMsg.text && <p className={'mt-3 rounded-lg p-2 text-sm ' + msgClass(nameMsg)}>{nameMsg.text}</p>}
      </form>

      <form onSubmit={savePassword} className={box}>
        <h2 className="font-semibold">Change password</h2>
        <label htmlFor="cur" className="mt-4 block text-sm font-medium text-slate-700">Current password</label>
        <input id="cur" type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} className={input} />
        <label htmlFor="new" className="mt-3 block text-sm font-medium text-slate-700">New password</label>
        <input id="new" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} className={input} />
        <label htmlFor="conf" className="mt-3 block text-sm font-medium text-slate-700">Confirm new password</label>
        <input id="conf" type="password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} className={input} />
        <button disabled={busy} className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">Change password</button>
        {pwMsg.text && <p className={'mt-3 rounded-lg p-2 text-sm ' + msgClass(pwMsg)}>{pwMsg.text}</p>}
      </form>
    </section>
  )
}