/**
 * Test database for the integration tests.
 *
 * Integration tests empty and refill the collections before every test, so they
 * must never run on the real database. They use MONGO_URI_TEST (from .env locally,
 * from the workflow in CI) and refuse any database whose name does not end in "_test".
 */
import { beforeAll, afterAll, beforeEach } from 'vitest'
import mongoose from 'mongoose'
import supertest from 'supertest'
import { connectToDb, disconnectFromDb } from '../../src/db/mongo.js'
import { seedDatabase, ALL_MODELS } from '../../src/db/seedData.js'
import { createToken } from '../../src/utils/token.js'

/** An id with the right format that no document has: used to test 404s. */
export const UNKNOWN_ID = '000000000000000000000000'

/**
 * Connects before the file's tests, reloads the demo data before each test and
 * disconnects at the end. Returns a function giving the documents created by the
 * last seed, e.g. `seeded().students.lea.id`.
 */
export function useTestDatabase () {
  let data

  beforeAll(async () => {
    const uri = process.env.MONGO_URI_TEST
    if (!uri) throw new Error('MONGO_URI_TEST is not set (see .env.example)')
    await connectToDb(uri, { quiet: true })
    const name = mongoose.connection.name
    if (!name.endsWith('_test')) {
      await disconnectFromDb()
      throw new Error(`Refusing to run integration tests on "${name}": the database name must end with "_test"`)
    }
    // Build the unique indexes (student email, one application per student and offer).
    await Promise.all(ALL_MODELS.map(Model => Model.syncIndexes()))
  })

  beforeEach(async () => {
    data = await seedDatabase()
  })

  afterAll(async () => {
    await disconnectFromDb()
  })

  return () => data
}

/** Requests sent as a given user: `as(app, seeded().users.lea).get('/api/offers')`. */
export const as = (app, user) => supertest.agent(app).set('Authorization', `Bearer ${createToken(user._id)}`)
