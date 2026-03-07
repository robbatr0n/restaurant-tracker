import type { Restaurant } from '../types/restaurant.js'
import { useNavigate } from 'react-router-dom'

interface Props {
  restaurant: Restaurant
}

export default function RestaurantCard({ restaurant }: Props) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/restaurants/${restaurant.id}`)}
      className="bg-white rounded-xl shadow-sm border border-neutral-100 p-5 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-neutral-900 text-base leading-tight">
          {restaurant.name}
        </h3>
        <span
          className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${
            restaurant.status === 'been'
              ? 'bg-green-100 text-green-700'
              : 'bg-amber-100 text-amber-700'
          }`}
        >
          {restaurant.status === 'been' ? 'Been' : 'Want to try'}
        </span>
      </div>

      <div className="mt-2 space-y-1">
        {restaurant.cuisine && <p className="text-sm text-neutral-500">{restaurant.cuisine}</p>}
        {restaurant.city && <p className="text-sm text-neutral-400">{restaurant.city}</p>}
        {restaurant.priceRange && (
          <p className="text-sm text-neutral-400">{restaurant.priceRange}</p>
        )}
      </div>

      {restaurant.notes && (
        <p className="mt-3 text-sm text-neutral-600 line-clamp-2">{restaurant.notes}</p>
      )}
    </div>
  )
}
