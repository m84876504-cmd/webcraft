import { Link } from 'react-router-dom'
import { Star, Clock } from 'lucide-react'

export default function ServiceCard({ service }) {
  return (
    <Link
      to={`/services/${service._id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex h-40 items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-500 px-4 text-center text-sm font-semibold text-white/90">
        {service.category?.name}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-slate-500">{service.seller?.name}</p>
        <h3 className="mt-1 line-clamp-2 font-semibold text-slate-900 group-hover:text-indigo-600">
          {service.title}
        </h3>

        <div className="mt-2 flex items-center gap-1 text-sm">
          <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
          {service.ratingCount > 0 ? (
            <>
              <span className="font-semibold text-slate-800">{service.ratingAverage.toFixed(1)}</span>
              <span className="text-slate-500">({service.ratingCount})</span>
            </>
          ) : (
            <span className="text-slate-500">No reviews yet</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-4 w-4" />
            {service.deliveryDays} days
          </span>
          <span className="text-sm text-slate-500">
            Starting at <span className="text-lg font-bold text-slate-900">${service.price}</span>
          </span>
        </div>
      </div>
    </Link>
  )
}