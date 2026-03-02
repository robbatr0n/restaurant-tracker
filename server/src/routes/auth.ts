import type { FastifyInstance } from 'fastify'
import { db } from '../db/index.js'
import { users } from '../db/schema.js'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcrypt'

interface AuthBody {
  email: string
  password: string
}

export default async (app: FastifyInstance) => {
  // POST /auth/register
  // Creates a new user account
  // Returns an access token and sets a refresh token cookie
  app.post<{ Body: AuthBody }>('/auth/register', async (req, reply) => {
    const { email, password } = req.body

    const existing = await db.select().from(users).where(eq(users.email, email))
    if (existing.length > 0) {
      return reply.status(400).send({ error: 'Email already in use' })
    }

    const passwordHash = await bcrypt.hash(password, 12)

    const [user] = await db.insert(users).values({ email, passwordHash }).returning()

    if (!user) {
      return reply.status(500).send({ error: 'Failed to create user' })
    }

    const accessToken = app.jwt.sign({ id: user.id, email: user.email }, { expiresIn: '15m' })

    const refreshToken = app.jwt.sign({ id: user.id }, { expiresIn: '7d' })

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days in seconds
    })

    return { accessToken }
  })

  // POST /auth/login
  // Authenticates an existing user
  // Same response pattern as register
  app.post<{ Body: AuthBody }>('/auth/login', async (req, reply) => {
    const { email, password } = req.body

    const [user] = await db.select().from(users).where(eq(users.email, email))

    if (!user) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid) {
      return reply.status(401).send({ error: 'Invalid credentials' })
    }

    const accessToken = app.jwt.sign({ id: user.id, email: user.email }, { expiresIn: '15m' })

    const refreshToken = app.jwt.sign({ id: user.id }, { expiresIn: '7d' })

    reply.setCookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return { accessToken }
  })

  // POST /auth/refresh
  // Issues a new access token using the refresh token cookie
  // Called automatically by the frontend when an access token expires
  app.post('/auth/refresh', async (req, reply) => {
    const refreshToken = req.cookies.refreshToken
    if (!refreshToken) {
      return reply.status(401).send({ error: 'No refresh token' })
    }

    try {
      const decoded = app.jwt.verify<{ id: string }>(refreshToken)

      const [user] = await db.select().from(users).where(eq(users.id, decoded.id))
      if (!user) {
        return reply.status(401).send({ error: 'User not found' })
      }

      const accessToken = app.jwt.sign({ id: user.id, email: user.email }, { expiresIn: '15m' })

      return { accessToken }
    } catch {
      return reply.status(401).send({ error: 'Invalid refresh token' })
    }
  })

  // POST /auth/logout
  // Clears the refresh token cookie
  // The client should also discard the access token from memory
  app.post('/auth/logout', async (_req, reply) => {
    reply.clearCookie('refreshToken', { path: '/' })
    return { success: true }
  })
}
