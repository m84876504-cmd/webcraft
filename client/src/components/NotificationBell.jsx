import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { api } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function NotificationBell() {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [unread, setUnread] = useState(0)
  const [open, setOpen] = useState(false)

  const load = () =>
    api('/notifications', { token })
      .then((d) => { setItems(d.notifications); setUnread(d.unread) })
      .catch(() => {})

  useEffect(() => {
    load()
    const t = setInterval(load, 30000)
    return () => clearInterval(t)
  }, [token])

  const toggle = async () => {
    const next = !open
    setOpen(next)
    if (next && unread > 0) {
      await api('/notifications/read-all', { method: 'PATCH', token }).catch(() => {})
      setUnread(0)
    }
  }

  return (
    <div className="relative">
      <button onClick={toggle} className="relative rounded-lg p-2 text-slate-700 hover:bg-slate-100" aria-label="Notifications">
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
            {unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          {items.length === 0 ? (
            <p className="p-3 text-sm text-slate-500">No notifications.</p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {items.map((n) => (
                <li key={n._id}>
                  <Link
                    to={n.link || '#'}
                    onClick={() => setOpen(false)}
                    className="block rounded-lg p-3 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    {n.message}
                    <span className="mt-1 block text-xs text-slate-400">{new Date(n.createdAt).toLocaleString()}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}