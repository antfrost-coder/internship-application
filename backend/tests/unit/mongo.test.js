/**
 * Unit test for src/db/mongo.js: the app refuses to start without a connection string.
 */
import { describe, it, expect } from 'vitest'
import { connectToDb } from '../../src/db/mongo.js'

describe('connectToDb', () => {
  it('fails with a clear message when MONGO_URI is missing', async () => {
    await expect(connectToDb('')).rejects.toThrow('MONGO_URI is not set')
  })
})
