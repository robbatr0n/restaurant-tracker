import api from './api.js'

export interface PlaceSuggestion {
  placePrediction: {
    placeId: string
    text: {
      text: string
    }
    structuredFormat: {
      mainText: { text: string }
      secondaryText: { text: string }
    }
  }
}

export interface PlaceDetails {
  id: string
  displayName: { text: string }
  formattedAddress: string
  location: { latitude: number; longitude: number }
  priceLevel?: string
  websiteUri?: string
  primaryType?: string
}

export const getAutocompleteSuggestions = async (input: string): Promise<PlaceSuggestion[]> => {
  const { data } = await api.get(`/places/autocomplete?input=${encodeURIComponent(input)}`)
  return data
}

export const getPlaceDetails = async (placeId: string): Promise<PlaceDetails> => {
  const { data } = await api.get(`/places/${placeId}`)
  return data
}
