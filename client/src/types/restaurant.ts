export type Status = 'want_to_try' | 'been'
export type PriceRange = '£' | '££' | '£££' | '££££'

export interface Restaurant {
  id: string
  userId: string
  name: string
  cuisine: string | null
  city: string | null
  address: string | null
  lat: string | null
  lng: string | null
  priceRange: PriceRange | null
  source: string | null
  status: Status
  visitedAt: string | null
  notes: string | null
  googlePlaceId: string | null
  createdAt: string
  updatedAt: string
}

export type NewRestaurant = Omit<Restaurant, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
export type UpdateRestaurant = Partial<NewRestaurant>
