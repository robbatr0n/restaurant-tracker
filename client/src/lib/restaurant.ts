import api from './api.js'
import type { Restaurant, NewRestaurant, UpdateRestaurant } from '../types/restaurant.js'

export const getRestaurants = async (): Promise<Restaurant[]> => {
  const { data } = await api.get('/restaurants')
  return data
}

export const getRestaurant = async (id: string): Promise<Restaurant> => {
  const { data } = await api.get(`/restaurants/${id}`)
  return data
}

export const createRestaurant = async (restaurant: NewRestaurant): Promise<Restaurant> => {
  const { data } = await api.post('/restaurants', restaurant)
  return data
}

export const updateRestaurant = async (
  id: string,
  updates: UpdateRestaurant
): Promise<Restaurant> => {
  const { data } = await api.patch(`/restaurants/${id}`, updates)
  return data
}

export const deleteRestaurant = async (id: string): Promise<void> => {
  await api.delete(`/restaurants/${id}`)
}
