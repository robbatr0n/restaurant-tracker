import { useState, useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getAutocompleteSuggestions, getPlaceDetails } from '../lib/places.js'
import { createRestaurant } from '../lib/restaurant.js'
import type { PlaceSuggestion } from '../lib/places.js'
import type { NewRestaurant, PriceRange, Status } from '../types/restaurant.js'

interface Props {
  onClose: () => void
}

// Maps Google's price level to our enum
const mapPriceLevel = (priceLevel?: string): PriceRange | null => {
  const map: Record<string, PriceRange> = {
    PRICE_LEVEL_INEXPENSIVE: '£',
    PRICE_LEVEL_MODERATE: '££',
    PRICE_LEVEL_EXPENSIVE: '£££',
    PRICE_LEVEL_VERY_EXPENSIVE: '££££',
  }
  return priceLevel ? (map[priceLevel] ?? null) : null
}

export default function AddRestaurantModal({ onClose }: Props) {
  const queryClient = useQueryClient()

  // Search state
  const [searchInput, setSearchInput] = useState('')
  const [suggestions, setSuggestions] = useState<PlaceSuggestion[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)

  // Form state
  const [form, setForm] = useState<Partial<NewRestaurant>>({
    status: 'want_to_try',
  })
  const [placeSelected, setPlaceSelected] = useState(false)

  const { mutate: create, isPending } = useMutation({
    mutationFn: (data: NewRestaurant) => createRestaurant(data),
    onSuccess: () => {
      // Invalidate the restaurants query so the list refreshes
      queryClient.invalidateQueries({ queryKey: ['restaurants'] })
      onClose()
    },
  })

  // Debounce search to avoid hammering the API on every keystroke
  const handleSearchChange = useCallback(async (value: string) => {
    setSearchInput(value)
    setPlaceSelected(false)

    if (value.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    setSearchLoading(true)
    try {
      const results = await getAutocompleteSuggestions(value)
      setSuggestions(results)
      setShowSuggestions(true)
    } catch {
      setSuggestions([])
    } finally {
      setSearchLoading(false)
    }
  }, [])

  // When user selects a suggestion, fetch full details and autofill form
  const handleSelectPlace = async (suggestion: PlaceSuggestion) => {
    const { placeId, structuredFormat } = suggestion.placePrediction
    setSearchInput(structuredFormat.mainText.text)
    setShowSuggestions(false)
    setSearchLoading(true)

    const mapPrimaryType = (primaryType?: string): string => {
      if (!primaryType) return ''
      // Convert google's snake_case type to readable cuisine
      // e.g. "british_restaurant" -> "British"
      return primaryType
        .replace('_restaurant', '')
        .replace('_', ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
    }

    try {
      const details = await getPlaceDetails(placeId)
      setForm((prev) => ({
        ...prev,
        name: details.displayName.text,
        address: details.formattedAddress,
        city: extractCity(details.formattedAddress),
        lat: details.location.latitude.toString(),
        lng: details.location.longitude.toString(),
        priceRange: mapPriceLevel(details.priceLevel),
        cuisine: mapPrimaryType(details.primaryType),
        googlePlaceId: details.id,
      }))
      setPlaceSelected(true)
    } catch {
      // If details fail, still allow manual entry
      setForm((prev) => ({
        ...prev,
        name: structuredFormat.mainText.text,
      }))
      setPlaceSelected(true)
    } finally {
      setSearchLoading(false)
    }
  }

  // Naive city extraction from formatted address
  // Google addresses typically end with "City, Country"
  const extractCity = (address: string): string => {
    const parts = address.split(',')
    return parts.length >= 2 ? parts[parts.length - 2].trim() : ''
  }

  const handleSubmit = () => {
    if (!form.name) return
    create(form as NewRestaurant)
  }

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-end sm:items-center justify-center z-50"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-neutral-100">
          <h2 className="text-lg font-semibold text-neutral-900">Add Restaurant</h2>
          <button
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-900 transition-colors text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Search sits outside scroll container so dropdown is not clipped */}
        <div className="px-6 pt-4 pb-2">
          <div className="relative">
            <label className="text-sm font-medium text-neutral-700 block mb-1">
              Search for a restaurant
            </label>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="e.g. Gymkhana London"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
              autoFocus
            />

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-neutral-200 rounded-lg shadow-lg z-10 overflow-hidden">
                {suggestions.map((s) => (
                  <button
                    key={s.placePrediction.placeId}
                    onClick={() => handleSelectPlace(s)}
                    className="w-full text-left px-4 py-3 hover:bg-neutral-50 transition-colors border-b border-neutral-100 last:border-0"
                  >
                    <p className="text-sm font-medium text-neutral-900">
                      {s.placePrediction.structuredFormat.mainText.text}
                    </p>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      {s.placePrediction.structuredFormat.secondaryText?.text}
                    </p>
                  </button>
                ))}
              </div>
            )}

            {searchLoading && <p className="text-xs text-neutral-400 mt-1">Searching...</p>}
          </div>
        </div>

        {/* Scrollable form fields */}
        <div className="px-6 pb-4 space-y-4 max-h-[50vh] overflow-y-auto">
          {placeSelected && (
            <>
              {/* Name */}
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-1">Name</label>
                <input
                  type="text"
                  value={form.name ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                />
              </div>

              {/* Cuisine */}
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-1">Cuisine</label>
                <input
                  type="text"
                  value={form.cuisine ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))}
                  placeholder="e.g. Indian, Italian, Japanese"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                />
              </div>

              {/* City */}
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-1">City</label>
                <input
                  type="text"
                  value={form.city ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                />
              </div>

              {/* Price range and status on same row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">
                    Price range
                  </label>
                  <select
                    value={form.priceRange ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priceRange: (e.target.value as PriceRange) || null }))
                    }
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 bg-white transition-colors"
                  >
                    <option value="">Unknown</option>
                    <option value="£">£</option>
                    <option value="££">££</option>
                    <option value="£££">£££</option>
                    <option value="££££">££££</option>
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">Status</label>
                  <select
                    value={form.status ?? 'want_to_try'}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as Status }))}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 bg-white transition-colors"
                  >
                    <option value="want_to_try">Want to try</option>
                    <option value="been">Been</option>
                  </select>
                </div>
              </div>

              {/* Source */}
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-1">
                  How did you hear about it?
                </label>
                <input
                  type="text"
                  value={form.source ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                  placeholder="e.g. NYT list, friend recommendation"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-neutral-700 block mb-1">Notes</label>
                <textarea
                  value={form.notes ?? ''}
                  onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                  placeholder="Anything you want to remember..."
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-neutral-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!placeSelected || !form.name || isPending}
            className="px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? 'Adding...' : 'Add restaurant'}
          </button>
        </div>
      </div>
    </div>
  )
}
