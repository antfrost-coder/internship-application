/**
 * Authentication and role-based access control (SDD, section 7).
 *   router.use(authenticate)                       a valid token is required
 *   router.post('/', authorize(ROLES.RECRUITER))   and one of these roles
 */
import { verifyToken } from '../utils/token.js'
import { User } from '../models/index.js'
import { httpError } from '../utils/errorHandler.js'

/**
 * Reads `Authorization: Bearer <token>` and sets req.user. The user is loaded
 * from the database on every request, so a role change applies immediately.
 */
export async function authenticate (req, _res, next) {
  try {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ')
    if (scheme !== 'Bearer' || !token) throw httpError(401, 'Please log in first')
    const user = await User.findById(verifyToken(token))
    if (!user) throw httpError(401, 'Invalid or expired session, please log in again')
    req.user = user
    next()
  } catch (err) {
    next(err)
  }
}

export const authorize = (...roles) => (req, _res, next) => {
  next(roles.includes(req.user?.role) ? undefined : httpError(403, 'Your role does not allow this action'))
}
