/**
 * Express app configuration (MVC):
 *  - models/       Mongoose schemas, middleware and query helpers (data + database access)
 *  - controllers/  business logic, input validation, responses
 *  - routes/       only map URLs to controller functions
 * The app does not connect to MongoDB itself: src/index.js does (and the tests do),
 * so importing the app never opens a connection or a port.
 */
import express from 'express'
import helmet from 'helmet'
import systemRoutes from './routes/system.routes.js'
import studentRoutes from './routes/student.routes.js'
import companyRoutes from './routes/company.routes.js'
import offerRoutes from './routes/offer.routes.js'
import applicationRoutes from './routes/application.routes.js'
import monitoringRoutes from './routes/monitoring.routes.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import notificationRoutes from './routes/notification.routes.js'
import internshipRoutes from './routes/internship.routes.js'
import { authenticate } from './middleware/auth.js'
import { errorHandler, httpError } from './utils/errorHandler.js'

const app = express()

// Security headers
app.use(helmet())

// Parse JSON bodies (a malformed body becomes a 400 in errorHandler).
app.use(express.json())

// Public routes
app.use('/', systemRoutes)
app.use('/api/auth', authRoutes)

// Everything below requires a valid token; each router then checks the role.
app.use('/api', authenticate)
app.use('/api/users', userRoutes)
app.use('/api/students', studentRoutes)
app.use('/api/companies', companyRoutes)
app.use('/api/offers', offerRoutes)
app.use('/api/applications', applicationRoutes)
app.use('/api/internships', internshipRoutes)
app.use('/api/notifications', notificationRoutes)
app.use('/api/monitoring', monitoringRoutes)

// Unknown route: same JSON error shape as every other error.
app.use((_req, _res, next) => next(httpError(404, 'Route not found')))

// Global error middleware last
app.use(errorHandler)

export default app
