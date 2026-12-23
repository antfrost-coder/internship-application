/**
 * Options and middleware shared by every model.
 */
import mongoose from 'mongoose'
import { httpError } from '../utils/errorHandler.js'

/**
 * JSON sent to clients: keeps `_id`, adds the same value as a string `id`,
 * and hides Mongoose's internal `__v` version key.
 */
export const schemaOptions = {
  timestamps: true,
  toJSON: { virtuals: true, versionKey: false },
  toObject: { virtuals: true, versionKey: false }
}

/**
 * Mongoose error middleware: a duplicate key (MongoDB error 11000, raised by a
 * unique index) becomes an HTTP 409 with a readable message instead of a 500.
 */
export function duplicateKeyAsConflict (schema, message) {
  const handler = (error, _res, next) => {
    if (error?.code === 11000) return next(httpError(409, message))
    next(error)
  }
  schema.post('save', handler)
  schema.post('findOneAndUpdate', handler)
}

/**
 * Document middleware run before `doc.deleteOne()`: refuses the deletion with
 * a 409 while documents of `childModel` still reference this one, so the
 * database never contains an offer of a deleted company, for example.
 */
export function preventDeleteWhileReferenced (schema, { childModel, field, message }) {
  schema.pre('deleteOne', { document: true, query: false }, async function () {
    const Child = mongoose.model(childModel)
    if (await Child.exists({ [field]: this._id })) throw httpError(409, message)
  })
}
