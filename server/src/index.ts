import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import jwt from '@fastify/jwt'
import 'dotenv/config'

const app = Fastify({
  logger: true,
})

// plugins
app.register(cookie)
app.register(jwt, {
  secret: process.env.JWT_SECRET!,
  cookie: {
    cookieName: 'refreshToken',
    signed: false,
  },
})

app.get('/health', async () => {
  return { status: 'ok' }
})

const start = async () => {
  try {
    await app.listen({
      port: Number(process.env.PORT) || 3000,
      host: '0.0.0.0',
    })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
