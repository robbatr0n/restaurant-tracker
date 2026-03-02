import fp from 'fastify-plugin'
import jwt from '@fastify/jwt'
import cookie from '@fastify/cookie'
import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify'

/**
 * Auth Plugin
 *
 * Registers JWT and cookie support, and decorates the app instance
 * with an `authenticate` preHandler that can be used to protect routes.
 *
 * Wrapped with fastify-plugin (fp) so that the `authenticate` decorator
 * is available globally rather than scoped to this plugin only.
 *
 * Usage on protected routes:
 * app.get('/protected', { preHandler: [app.authenticate] }, handler)
 */
export default fp(async (app: FastifyInstance) => {
  app.register(cookie)
  app.register(jwt, {
    secret: process.env.JWT_SECRET!,
  })

  app.decorate('authenticate', async (req: FastifyRequest, reply: FastifyReply) => {
    try {
      await req.jwtVerify()
    } catch {
      reply.status(401).send({ error: 'Unauthorised' })
    }
  })
})
