/**
 * Express app configuration (MVC):
 *  - models/       Mongoose schemas, middleware and query helpers (data + database access)
 *  - controllers/  business logic, input validation, responses
 *  - routes/       only map URLs to controller functions
 * The app does not connect to MongoDB itself: src/index.js does (and the tests do),
 * so importing the app never opens a connection or a port.
 */
import express from 'express'
import systemRoutes from './routes/system.routes.js'
import studentRoutes from './routes/student.routes.js'
import companyRoutes from './routes/company.routes.js'
import offerRoutes from './routes/offer.routes.js'
import applicationRoutes from './routes/application.routes.js'
import monitoringRoutes from './routes/monitoring.routes.js'
import { errorHandler, httpError } from './utils/errorHandler.js'

const app = express()

// Parse JSON bodies (a malformed body becomes a 400 in errorHandler).
app.use(express.json())

app.use('/', systemRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api/offers', offerRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/monitoring', monitoringRoutes)

// Unknown route: same JSON error shape as every other error.
app.use((_req, _res, next) => next(httpError(404, 'Route not found')))

// Global error middleware last
app.use(errorHandler)

export default app
