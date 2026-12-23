/**
 * Company: epic "Company Management" (SCRUM-11), stories SCRUM-32, 33, 35, 40.
 */
import mongoose from 'mongoose'
import { schemaOptions, preventDeleteWhileReferenced } from './plugins.js'
import { sameText } from '../utils/text.js'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL = /^https?:\/\/\S+$/

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    sector: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    website: { type: String, default: null, match: [URL, 'website must be an http(s) URL'] },
    contactName: { type: String, default: null, trim: true },
    contactEmail: { type: String, required: true, trim: true, lowercase: true, match: [EMAIL, 'contactEmail must be a valid email address'] },
    contactPhone: { type: String, default: null, trim: true }
  },
  schemaOptions
)

preventDeleteWhileReferenced(companySchema, {
  childModel: 'Offer',
  field: 'companyId',
  message: 'Company still has internship offers; delete them first'
})

/** Query helper: Company.find().inCity('paris'). */
companySchema.query.inCity = function (city) {
  return city === undefined ? this : this.where({ city: sameText(city) })
}

export default mongoose.model('Company', companySchema, 'companies')
