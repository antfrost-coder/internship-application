/**
 * `npm run seed`: fills the database named in MONGO_URI with the demo data.
 * Warning: it first deletes everything in the collections of the application.
 */
import { connectToDb, disconnectFromDb } from './mongo.js'
import { seedDatabase, ALL_MODELS, DEMO_PASSWORD } from './seedData.js'
import { addDemoData } from './demoData.js'

try {
  await connectToDb()
  await Promise.all(ALL_MODELS.map(Model => Model.syncIndexes()))
  const data = await seedDatabase()
  await addDemoData(data)
  for (const Model of ALL_MODELS) {
    console.log(`${Model.collection.collectionName}: ${await Model.countDocuments()} documents`)
  }
  console.log(`\nDemo accounts, password "${DEMO_PASSWORD}":`)
  for (const user of [data.users.ines, data.users.marc, data.users.staff, data.users.admin]) {
    console.log(`  ${user.role.padEnd(13)} ${user.email}`)
  }
} catch (err) {
  console.error('Seed failed:', err.message)
  process.exitCode = 1
} finally {
  await disconnectFromDb()
}
