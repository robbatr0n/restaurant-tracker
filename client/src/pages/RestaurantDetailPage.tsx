import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getRestaurant, updateRestaurant, deleteRestaurant } from '../lib/restaurant.js'
import { useState } from 'react'
import type { UpdateRestaurant, Status, PriceRange } from '../types/restaurant.js'

export default function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [isEditing, setIsEditing] = useState(false)
  const [form, setForm] = useState<UpdateRestaurant>({})
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  const { data: restaurant, isLoading } = useQuery({
    queryKey: ['restaurant', id],
    queryFn: () => getRestaurant(id!),
    enabled: !!id,
  })

  const { mutate: update, isPending: isUpdating } = useMutation({
    mutationFn: (data: UpdateRestaurant) => updateRestaurant(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] })
      queryClient.invalidateQueries({ queryKey: ['restaurant', id] })
      setIsEditing(false)
    },
  })

  const { mutate: remove, isPending: isDeleting } = useMutation({
    mutationFn: () => deleteRestaurant(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['restaurants'] })
      navigate('/')
    },
  })

  const handleEdit = () => {
    if (!restaurant) return
    setForm({
      name: restaurant.name,
      cuisine: restaurant.cuisine ?? '',
      city: restaurant.city ?? '',
      address: restaurant.address ?? '',
      priceRange: restaurant.priceRange ?? undefined,
      source: restaurant.source ?? '',
      status: restaurant.status,
      notes: restaurant.notes ?? '',
      visitedAt: restaurant.visitedAt ?? undefined,
    })
    setIsEditing(true)
  }

  const handleSave = () => {
    update(form)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <p className="text-neutral-400">Loading...</p>
      </div>
    )
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <p className="text-neutral-400">Restaurant not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="bg-white border-b border-neutral-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-neutral-400 hover:text-neutral-900 transition-colors"
          >
            ← Back
          </button>
          <h1 className="text-lg font-semibold text-neutral-900 flex-1 truncate">
            {restaurant.name}
          </h1>
          {!isEditing && (
            <button
              onClick={handleEdit}
              className="text-sm text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              Edit
            </button>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {/* Status badge */}
        <div className="flex items-center gap-2">
          <span
            className={`text-sm font-medium px-3 py-1 rounded-full ${
              restaurant.status === 'been'
                ? 'bg-green-100 text-green-700'
                : 'bg-amber-100 text-amber-700'
            }`}
          >
            {restaurant.status === 'been' ? 'Been' : 'Want to try'}
          </span>
        </div>

        {/* Main card */}
        <div className="bg-white rounded-xl border border-neutral-100 shadow-sm p-6 space-y-4">
          {isEditing ? (
            <>
              {/* Edit form */}
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">Name</label>
                  <input
                    type="text"
                    value={form.name ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-neutral-700 block mb-1">
                      Cuisine
                    </label>
                    <input
                      type="text"
                      value={form.cuisine ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, cuisine: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-700 block mb-1">City</label>
                    <input
                      type="text"
                      value={form.city ?? ''}
                      onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
                      className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">Address</label>
                  <input
                    type="text"
                    value={form.address ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium text-neutral-700 block mb-1">
                      Price range
                    </label>
                    <select
                      value={form.priceRange ?? ''}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          priceRange: (e.target.value as PriceRange) || undefined,
                        }))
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
                    <label className="text-sm font-medium text-neutral-700 block mb-1">
                      Status
                    </label>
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

                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">
                    How did you hear about it?
                  </label>
                  <input
                    type="text"
                    value={form.source ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">
                    Date visited
                  </label>
                  <input
                    type="date"
                    value={
                      form.visitedAt ? new Date(form.visitedAt).toISOString().split('T')[0] : ''
                    }
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        visitedAt: e.target.value
                          ? new Date(e.target.value).toISOString()
                          : undefined,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-neutral-700 block mb-1">Notes</label>
                  <textarea
                    value={form.notes ?? ''}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    rows={4}
                    className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-lg outline-none focus:border-neutral-900 transition-colors resize-none"
                  />
                </div>
              </div>

              {/* Edit actions */}
              <div className="flex justify-end gap-3 pt-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={isUpdating}
                  className="px-4 py-2 text-sm font-medium bg-neutral-900 text-white rounded-lg hover:bg-neutral-700 disabled:opacity-50 transition-colors"
                >
                  {isUpdating ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </>
          ) : (
            <>
              {/* View mode */}
              <div className="space-y-3">
                {restaurant.cuisine && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">Cuisine</p>
                    <p className="text-sm text-neutral-900 mt-0.5">{restaurant.cuisine}</p>
                  </div>
                )}

                {restaurant.address && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">Address</p>
                    <p className="text-sm text-neutral-900 mt-0.5">{restaurant.address}</p>
                  </div>
                )}

                {restaurant.priceRange && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">Price</p>
                    <p className="text-sm text-neutral-900 mt-0.5">{restaurant.priceRange}</p>
                  </div>
                )}

                {restaurant.source && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">
                      How you heard about it
                    </p>
                    <p className="text-sm text-neutral-900 mt-0.5">{restaurant.source}</p>
                  </div>
                )}

                {restaurant.visitedAt && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">Visited</p>
                    <p className="text-sm text-neutral-900 mt-0.5">
                      {new Date(restaurant.visitedAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                )}

                {restaurant.notes && (
                  <div>
                    <p className="text-xs text-neutral-400 uppercase tracking-wide">Notes</p>
                    <p className="text-sm text-neutral-900 mt-0.5 whitespace-pre-wrap">
                      {restaurant.notes}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Delete */}
        {!isEditing && (
          <div className="pt-4">
            {showDeleteConfirm ? (
              <div className="bg-red-50 border border-red-100 rounded-xl p-4">
                <p className="text-sm text-red-700 font-medium">Delete this restaurant?</p>
                <p className="text-sm text-red-500 mt-1">This cannot be undone.</p>
                <div className="flex gap-3 mt-3">
                  <button
                    onClick={() => remove()}
                    disabled={isDeleting}
                    className="px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                  >
                    {isDeleting ? 'Deleting...' : 'Yes, delete'}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    className="px-4 py-2 text-sm text-neutral-600 hover:text-neutral-900 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="text-sm text-red-400 hover:text-red-600 transition-colors"
              >
                Delete restaurant
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
