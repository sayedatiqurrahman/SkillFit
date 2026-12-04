import app from './app.js'
import { env } from './config/env.js'
import { connectDB, disconnectDB } from './config/db.js'

async function start() {
  try {
    await connectDB()

    const server = app.listen(env.port, () => {
      console.log(`SkillFit API running on http://localhost:${env.port}/api`)
    })

    const shutdown = () => {
      server.close(async () => {
        await disconnectDB()
        process.exit(0)
      })
    }

    process.once('SIGINT', shutdown)
    process.once('SIGTERM', shutdown)
  } catch (err) {
    console.error('Server startup failed:', err)
    await disconnectDB()
    process.exit(1)
  }
}

start()
