import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getRestaurants } from '../lib/restaurant.js'
import RestaurantCard from '../components/RestaurantCard.js'
import FilterBar from '../components/FilterBar.js'
import AddRestaurantModal from '../components/AddRestaurantModal.js'
import type { Status } from '../types/restaurant.js'
import { logout } from '../lib/auth.js'

export default function HomePage() {
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedCuisine, setSelectedCuisine] = useState('')
  const [showAddModal, setShowAddModal] = useState(false)

  const { data: restaurants = [], isLoading } = useQuery({
    queryKey: ['restaurants'],
    queryFn: getRestaurants,
  })

  // Derive unique cities and cuisines from the data for filter dropdowns
  const cities = useMemo(() => {
    return [...new Set(restaurants.map((r) => r.city).filter(Boolean))] as string[]
  }, [restaurants])

  const cuisines = useMemo(() => {
    return [...new Set(restaurants.map((r) => r.cuisine).filter(Boolean))] as string[]
  }, [restaurants])

  // Apply filters
  const filtered = useMemo(() => {
    return restaurants.filter((r) => {
      if (status !== 'all' && r.status !== status) return false
      if (selectedCity && r.city !== selectedCity) return false
      if (selectedCuisine && r.cuisine !== selectedCuisine) return false
      return true
    })
  }, [restaurants, status, selectedCity, selectedCuisine])

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-semibold text-neutral-900">Restaurant Tracker</h1>
          <button
            onClick={logout}
            className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Filters */}
        <div className="mb-6">
          <FilterBar
            status={status}
            onStatusChange={setStatus}
            cities={cities}
            selectedCity={selectedCity}
            onCityChange={setSelectedCity}
            cuisines={cuisines}
            selectedCuisine={selectedCuisine}
            onCuisineChange={setSelectedCuisine}
          />
        </div>

        {/* Restaurant count */}
        <p className="text-sm text-neutral-400 mb-4">
          {filtered.length} {filtered.length === 1 ? 'restaurant' : 'restaurants'}
        </p>

        {/* Loading state */}
        {isLoading && <div className="text-center py-12 text-neutral-400">Loading...</div>}

        {/* Empty state */}
        {!isLoading && filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">No restaurants found</p>
            <p className="text-sm text-neutral-300 mt-1">Add one using the + button</p>
          </div>
        )}

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </main>

      {/* FAB */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-neutral-900 text-white rounded-full shadow-lg hover:bg-neutral-700 transition-colors flex items-center justify-center text-2xl"
      >
        +
      </button>

      {/* Add Restaurant Modal */}
      {showAddModal && <AddRestaurantModal onClose={() => setShowAddModal(false)} />}
    </div>
  )
}
