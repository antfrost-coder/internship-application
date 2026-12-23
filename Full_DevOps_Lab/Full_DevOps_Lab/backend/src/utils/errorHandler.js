/**
 * Centralized Express error handler.
 * Ensures consistent JSON error shape across the API: { error: true, message }.
 * - Expected errors (4xx) return their own message.
 * - Mongoose errors are translated: validation → 400, bad id → 400, duplicate key → 409.
 * - Unexpected errors (5xx) are logged and return a generic message,
 *   so internal details never leak to the client.
 */
export function toHttpError (err) {
  if (err?.name === 'ValidationError' && err.errors) {
    const first = Object.values(err.errors)[0]
    return { status: 400, message: first?.message ?? 'Invalid data' }
  }
  if (err?.name === 'CastError') return { status: 400, message: `Invalid value for ${err.path}` }
  if (err?.code === 11000) return { status: 409, message: 'Duplicate value' }
  return { status: err?.status ?? 500, message: err?.message ?? 'Error' }
}

export function errorHandler (err, _req, res, _next) {
  const { status, message } = toHttpError(err)
  if (status >= 500) {
    console.error(err)
    return res.status(status).json({ error: true, message: 'Internal Server Error' })
  }
  res.status(status).json({ error: true, message })
}

/** Creates an Error carrying an HTTP status, to pass to next(). */
export function httpError (status, message) {
  const err = new Error(message)
  err.status = status
  return err
}
