/** JSON Web Tokens: signed with JWT_SECRET, they only carry the user id. */
import jwt from 'jsonwebtoken'
import { httpError } from './errorHandler.js'

function secret () {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set: see .env.example')
  return process.env.JWT_SECRET
}

export function createToken (userId) {
  return jwt.sign({}, secret(), {
    algorithm: 'HS256', subject: String(userId), expiresIn: process.env.JWT_EXPIRES_IN ?? '8h'
  })
}

/** Returns the user id, or throws a 401. */
export function verifyToken (token) {
  const key = secret()
  try {
    return jwt.verify(token, key, { algorithms: ['HS256'] }).sub
  } catch {
    throw httpError(401, 'Invalid or expired session, please log in again')
  }
}
