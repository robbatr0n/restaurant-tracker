import type { FastifyInstance } from 'fastify'
import { db } from '../db/index.js'
import { restaurants } from '../db/schema.js'
import { eq, and } from 'drizzle-orm'
import type { NewRestaurant } from '../db/schema.js'

export default async (app: FastifyInstance) => {
  // All routes in here are protected — user must be authenticated
  // app.authenticate verifies the JWT from the Authorization header

  // ----------------------------------------------------------------
  // GET /restaurants
  // Returns all restaurants for the authenticated user
  // ----------------------------------------------------------------
  app.get('/restaurants', { preHandler: [app.authenticate] }, async (req, _reply) => {
    const user = req.user as { id: string }

    const results = await db.select().from(restaurants).where(eq(restaurants.userId, user.id))

    return results
  })

  // ----------------------------------------------------------------
  // GET /restaurants/:id
  // Returns a single restaurant by id
  // Checks userId to prevent users accessing each other's data
  // ----------------------------------------------------------------
  app.get<{ Params: { id: string } }>(
    '/restaurants/:id',
    { preHandler: [app.authenticate] },
    async (req, reply) => {
      const user = req.user as { id: string }

      const [restaurant] = await db
        .select()
        .from(restaurants)
        .where(and(eq(restaurants.id, req.params.id), eq(restaurants.userId, user.id)))

      if (!restaurant) {
        return reply.status(404).send({ error: 'Restaurant not found' })
      }

      return restaurant
    }
  )

  // ----------------------------------------------------------------
  // POST /restaurants
  // Creates a new restaurant for the authenticated user
  // ----------------------------------------------------------------
  app.post<{ Body: Omit<NewRestaurant, 'userId'> }>(
    '/restaurants',
    { preHandler: [app.authenticate] },
    async (req, reply) => {
      const user = req.user as { id: string }

      const [restaurant] = await db
        .insert(restaurants)
        .values({ ...req.body, userId: user.id })
        .returning()

      if (!restaurant) {
        return reply.status(500).send({ error: 'Failed to create restaurant' })
      }

      return reply.status(201).send(restaurant)
    }
  )

  // ----------------------------------------------------------------
  // PATCH /restaurants/:id
  // Partially updates a restaurant
  // Only updates fields that are provided in the request body
  // ----------------------------------------------------------------
  app.patch<{
    Params: { id: string }
    Body: Partial<Omit<NewRestaurant, 'userId'>>
  }>('/restaurants/:id', { preHandler: [app.authenticate] }, async (req, reply) => {
    const user = req.user as { id: string }

    const [existing] = await db
      .select()
      .from(restaurants)
      .where(and(eq(restaurants.id, req.params.id), eq(restaurants.userId, user.id)))

    if (!existing) {
      return reply.status(404).send({ error: 'Restaurant not found' })
    }

    const [updated] = await db
      .update(restaurants)
      .set({ ...req.body, updatedAt: new Date() })
      .where(and(eq(restaurants.id, req.params.id), eq(restaurants.userId, user.id)))
      .returning()

    return updated
  })

  // ----------------------------------------------------------------
  // DELETE /restaurants/:id
  // Deletes a restaurant
  // Checks userId so users can only delete their own restaurants
  // ----------------------------------------------------------------
  app.delete<{ Params: { id: string } }>(
    '/restaurants/:id',
    { preHandler: [app.authenticate] },
    async (req, reply) => {
      const user = req.user as { id: string }

      const [existing] = await db
        .select()
        .from(restaurants)
        .where(and(eq(restaurants.id, req.params.id), eq(restaurants.userId, user.id)))

      if (!existing) {
        return reply.status(404).send({ error: 'Restaurant not found' })
      }

      await db
        .delete(restaurants)
        .where(and(eq(restaurants.id, req.params.id), eq(restaurants.userId, user.id)))

      return reply.status(204).send()
    }
  )
}
