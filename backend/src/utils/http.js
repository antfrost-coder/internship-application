/**
 * Small helpers shared by the controllers.
 */
import { httpError } from './errorHandler.js'
import { isObjectId } from './text.js'
import { validate, pick } from './validate.js'

/**
 * Loads a document by id, or throws a 404. A malformed id is also a 404:
 * from the client's point of view, that resource does not exist.
 */
export async function findByIdOr404 (Model, id, label, buildQuery = query => query) {
  const doc = isObjectId(id) ? await buildQuery(Model.findById(id)) : null
  if (!doc) throw httpError(404, `${label} not found`)
  return doc
}

/** Validates a request body against a schema (400 if invalid) and keeps only its fields. */
export function checkedBody (body, schema, options) {
  const message = validate(body, schema, options)
  if (message) throw httpError(400, message)
  return pick(body, schema)
}

/** Reads a query-string id filter: undefined if absent, 400 if malformed. */
export function idFilter (value, name) {
  if (value === undefined) return undefined
  if (!isObjectId(value)) throw httpError(400, `${name} must be a valid id (24 hexadecimal characters)`)
  return value
}
