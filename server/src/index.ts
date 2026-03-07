import Fastify from 'fastify'
import cors from '@fastify/cors'
import authPlugin from './plugins/auth.js'
import authRoutes from './routes/auth.js'
import restaurantRoutes from './routes/restaurants.js'
import placesRoutes from './routes/places.js'
import 'dotenv/config'

const app = Fastify({ logger: true })

app.register(cors, {
  origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
  credentials: true,
})

app.register(authPlugin)
app.register(authRoutes)
app.register(restaurantRoutes)
app.register(placesRoutes)

app.get('/health', async () => {
  return { status: 'ok' }
})

const start = async () => {
  try {
    await app.listen({
      port: Number(process.env.PORT) || 3000,
      // 0.0.0.0 binds to all network interfaces
      host: '0.0.0.0',
    })
  } catch (err) {
    app.log.error(err)
    process.exit(1)
  }
}

start()
