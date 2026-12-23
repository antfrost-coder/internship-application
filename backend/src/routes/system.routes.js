/**
 * System routes: /, /api, /health, /version, /info, /boom and /api/metrics.
 */
import express from 'express'
import { home, health, version, info, boom } from '../controllers/system.controller.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'
import { metrics } from '../controllers/monitoring.controller.js'

const router = express.Router()

router.get('/', home)
router.get('/api', home)
router.get('/health', health)
router.get('/version', version)
router.get('/info', info)
router.get('/boom', boom)
router.get('/api/metrics', authenticate, authorize(ROLES.STAFF, ROLES.ADMIN), metrics)

export default router
