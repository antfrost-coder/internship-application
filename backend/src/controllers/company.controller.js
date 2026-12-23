/**
 * Company controller: Company Management (SCRUM-11, story SCRUM-40).
 */
import { Company, Offer, User } from '../models/index.js'
import { COMPANY_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { assertOwnCompany } from '../utils/access.js'
import { ROLES } from '../utils/roles.js'

/** GET /api/companies?city= */
export async function listCompanies (req, res, next) {
  try {
    res.status(200).json(await Company.find().inCity(req.query.city).sort({ createdAt: 1, _id: 1 }))
  } catch (err) {
    next(err)
  }
}

/** GET /api/companies/:id */
export async function getCompany (req, res, next) {
  try {
    res.status(200).json(await findByIdOr404(Company, req.params.id, 'Company'))
  } catch (err) {
    next(err)
  }
}

/** POST /api/companies (SCRUM-32): the recruiter who creates it is linked to it. */
export async function createCompany (req, res, next) {
  try {
    const data = checkedBody(req.body, COMPANY_SCHEMA)
    const isRecruiter = req.user.role === ROLES.RECRUITER
    if (isRecruiter && req.user.companyId) throw httpError(409, 'Your account already has a company')
    const company = await Company.create(data)
    if (isRecruiter) {
      req.user.companyId = company._id
      await req.user.save()
    }
    res.status(201).json(company)
  } catch (err) {
    next(err)
  }
}

/** PUT /api/companies/:id: company information and contacts (SCRUM-33, SCRUM-35). */
export async function updateCompany (req, res, next) {
  try {
    const company = await findByIdOr404(Company, req.params.id, 'Company')
    assertOwnCompany(req.user, company._id)
    company.set(checkedBody(req.body, COMPANY_SCHEMA, { partial: true }))
    res.status(200).json(await company.save())
  } catch (err) {
    next(err)
  }
}

/** GET /api/companies/:id/offers: the offers published by this company (SCRUM-34). */
export async function listCompanyOffers (req, res, next) {
  try {
    const company = await findByIdOr404(Company, req.params.id, 'Company')
    const offers = await Offer.find().filterBy({ companyId: company._id }).sort({ publishedAt: 1 })
    res.status(200).json(offers.map(offer => ({ ...offer.toJSON(), companyName: company.name })))
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/companies/:id: 409 while the company has offers (model middleware). */
export async function deleteCompany (req, res, next) {
  try {
    const company = await findByIdOr404(Company, req.params.id, 'Company')
    await company.deleteOne()
    await User.updateMany({ companyId: company._id }, { $set: { companyId: null } })
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}

