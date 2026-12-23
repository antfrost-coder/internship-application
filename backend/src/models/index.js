/**
 * Registers every model in one place. The delete middleware looks models up
 * by name (e.g. a company checks "Offer"), so they must all be registered.
 */
export { default as Student } from './student.model.js'
export { default as Company } from './company.model.js'
export { default as Offer, OFFER_STATUSES } from './offer.model.js'
export { default as Application, APPLICATION_STATUSES } from './application.model.js'
export { default as User } from './user.model.js'
export { default as Cv } from './cv.model.js'
export { default as Notification } from './notification.model.js'
export { default as Internship, VALIDATION_STATUSES } from './internship.model.js'
