import Fastify from 'fastify'
import 'dotenv/config'
import authPlugin from './plugins/auth.js'
import authRoutes from './routes/auth.js'
import restaurantRoutes from './routes/restaurants.js'

const app = Fastify({ logger: true })

app.register(authPlugin)
app.register(authRoutes)
app.register(restaurantRoutes)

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
