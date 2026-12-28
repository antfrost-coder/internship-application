/**
 * MongoDB Atlas connection (Lab 7, section 1.6).
 *
 * The lab template uses the native MongoClient. We connect through Mongoose
 * instead, because every model (src/models) uses Mongoose: one connection is
 * shared by the whole app, and getDb() still exposes the native Db object
 * for scripts that need it.
 */
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config({ quiet: true })

/**
 * Opens the connection. `uri` defaults to MONGO_URI from .env.
 * The database name comes from the URI path (…mongodb.net/iap) unless `dbName` is given.
 */
export async function connectToDb (uri = process.env.MONGO_URI, { dbName, quiet = false } = {}) {
  if (!uri) throw new Error('MONGO_URI is not set: copy .env.example to .env and fill it in')
  await mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 15000 })
  if (!quiet) console.log('Connected to MongoDB:', mongoose.connection.name)
  return mongoose.connection
}

/** Native driver Db object (same as `client.db()` in the lab template). */
export function getDb () {
  return mongoose.connection.db
}

export async function disconnectFromDb () {
  await mongoose.disconnect()
}
