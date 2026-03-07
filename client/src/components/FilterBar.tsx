import type { Status } from '../types/restaurant.js'

interface Props {
  status: Status | 'all'
  onStatusChange: (status: Status | 'all') => void
  cities: string[]
  selectedCity: string
  onCityChange: (city: string) => void
  cuisines: string[]
  selectedCuisine: string
  onCuisineChange: (cuisine: string) => void
}

export default function FilterBar({
  status,
  onStatusChange,
  cities,
  selectedCity,
  onCityChange,
  cuisines,
  selectedCuisine,
  onCuisineChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {/* Status filter */}
      <div className="flex rounded-lg border border-neutral-200 overflow-hidden">
        {(['all', 'want_to_try', 'been'] as const).map((s) => (
          <button
            key={s}
            onClick={() => onStatusChange(s)}
            className={`px-3 py-1.5 text-sm font-medium transition-colors ${
              status === s
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {s === 'all' ? 'All' : s === 'been' ? 'Been' : 'Want to try'}
          </button>
        ))}
      </div>

      {/* City filter */}
      {cities.length > 0 && (
        <select
          value={selectedCity}
          onChange={(e) => onCityChange(e.target.value)}
          className="px-3 py-1.5 text-sm border border-neutral-200 rounded-lg bg-white text-neutral-600 outline-none"
        >
          <option value="">All cities</option>
          {cities.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      )}

      {/* Cuisine filter */}
      {cuisines.length > 0 && (
        <select
          value={selectedCuisine}
          onChange={(e) => onCuisineChange(e.target.value)}
          className="px-3 py-1.5 text-sm border border-neutral-200 rounded-lg bg-white text-neutral-600 outline-none"
        >
          <option value="">All cuisines</option>
          {cuisines.map((cuisine) => (
            <option key={cuisine} value={cuisine}>
              {cuisine}
            </option>
          ))}
        </select>
      )}
    </div>
  )
}
