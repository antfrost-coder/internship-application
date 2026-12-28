/**
 * Text helpers for building MongoDB queries from user input.
 * User input is escaped before it goes into a RegExp, so "C++" or "a.b"
 * are searched literally and cannot inject regex syntax.
 */
export function escapeRegex (text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/** Case-insensitive exact match: "paris" matches "Paris" but not "Paris 15". */
export const sameText = value => new RegExp(`^${escapeRegex(value)}$`, 'i')

/** Case-insensitive "contains" match, used by the offer search (SCRUM-22). */
export const containsText = value => new RegExp(escapeRegex(value), 'i')

/** A MongoDB ObjectId written as 24 hexadecimal characters. */
export const isObjectId = value => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
