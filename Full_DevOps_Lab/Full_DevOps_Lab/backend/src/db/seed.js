/**
 * `npm run seed`: fills the database named in MONGO_URI with the demo data.
 * Warning: it first deletes every student, company, offer and application.
 */
import { connectToDb, disconnectFromDb } from './mongo.js'
import { seedDatabase } from './seedData.js'
import { Student, Company, Offer, Application } from '../models/index.js'

try {
  await connectToDb()
  await Promise.all([Student, Company, Offer, Application].map(Model => Model.syncIndexes()))
  await seedDatabase()
  for (const Model of [Student, Company, Offer, Application]) {
    console.log(`${Model.collection.collectionName}: ${await Model.countDocuments()} documents`)
  }
} catch (err) {
  console.error('Seed failed:', err.message)
  process.exitCode = 1
} finally {
  await disconnectFromDb()
}
