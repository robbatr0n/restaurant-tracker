import type { FastifyInstance } from 'fastify'

const PLACES_BASE_URL = 'https://places.googleapis.com/v1'

export default async (app: FastifyInstance) => {
  // ----------------------------------------------------------------
  // GET /places/autocomplete?input=gymkhana
  // Proxies Google Places autocomplete — returns restaurant suggestions
  // as the user types. We proxy through our backend to keep the API
  // key secret rather than exposing it in the frontend.
  // ----------------------------------------------------------------
  app.get<{ Querystring: { input: string } }>(
    '/places/autocomplete',
    { preHandler: [app.authenticate] },
    async (req, reply) => {
      const { input } = req.query

      if (!input) {
        return reply.status(400).send({ error: 'input query parameter is required' })
      }

      const response = await fetch(`${PLACES_BASE_URL}/places:autocomplete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY!,
        },
        body: JSON.stringify({
          input,
          // Bias results towards restaurants only
          includedPrimaryTypes: ['restaurant', 'cafe', 'bar', 'food'],
          // Bias results towards UK — not restrictive, just a hint
          locationBias: {
            circle: {
              center: { latitude: 51.5074, longitude: -0.1278 },
              radius: 50000.0,
            },
          },
        }),
      })

      if (!response.ok) {
        app.log.error(await response.json())
        return reply.status(500).send({ error: 'Failed to fetch autocomplete results' })
      }

      const data = (await response.json()) as { suggestions?: unknown[] }

      return data.suggestions ?? []
    }
  )

  // ----------------------------------------------------------------
  // GET /places/:placeId
  // Fetches full details for a specific place using its Google Place ID
  // Called when the user selects a suggestion from the autocomplete list
  // Returns name, address, coordinates, website, price level etc.
  // ----------------------------------------------------------------
  app.get<{ Params: { placeId: string } }>(
    '/places/:placeId',
    { preHandler: [app.authenticate] },
    async (req, reply) => {
      const { placeId } = req.params

      const response = await fetch(`${PLACES_BASE_URL}/places/${placeId}`, {
        method: 'GET',
        headers: {
          'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY!,
          // Field mask tells Google which fields to return
          // Only request what you need — you get billed per field group
          'X-Goog-FieldMask': [
            'id',
            'displayName',
            'formattedAddress',
            'location',
            'priceLevel',
            'websiteUri',
            'primaryType',
          ].join(','),
        },
      })

      if (!response.ok) {
        app.log.error(await response.json())
        return reply.status(500).send({ error: 'Failed to fetch autocomplete results' })
      }

      const place = await response.json()

      return place
    }
  )
}
