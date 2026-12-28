/**
 * App entrypoint (Lab 7, section 1.7).
 * Connects to MongoDB Atlas first, then opens the HTTP port.
 * The Express app lives in app.js so tests can import it without listening on a port.
 */
import app from './app.js'
import { connectToDb } from './db/mongo.js'

const port = process.env.PORT || 3000

async function start () {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set: see .env.example')
  await connectToDb()
  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`)
  })
}

start().catch(err => {
  console.error('Could not start the API:', err.message)
  process.exit(1)
})
