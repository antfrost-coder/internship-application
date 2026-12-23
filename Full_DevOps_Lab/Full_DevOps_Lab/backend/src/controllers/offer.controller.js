/**
 * Offer controller: Internship Offer Management (SCRUM-7, story SCRUM-41).
 * Every offer is returned with its companyName.
 */
import { Offer, Company } from '../models/index.js'
import { OFFER_SCHEMA } from '../utils/schemas.js'
import { findByIdOr404, checkedBody, idFilter } from '../utils/http.js'
import { httpError } from '../utils/errorHandler.js'
import { offerView } from '../utils/views.js'

const withCompany = query => query.populate('companyId')
const view = offer => offerView(offer.toJSON())

async function assertCompanyExists (companyId) {
  if (!(await Company.exists({ _id: companyId }))) throw httpError(404, 'Company not found')
}

/** GET /api/offers?q=&location=&field=&status=&companyId= (SCRUM-22, SCRUM-23) */
export async function listOffers (req, res, next) {
  try {
    const { q, location, field, status } = req.query
    const companyId = idFilter(req.query.companyId, 'companyId')
    const offers = await withCompany(
      Offer.find().search(q).filterBy({ location, field, status, companyId }).sort({ publishedAt: 1 })
    )
    res.status(200).json(offers.map(view))
  } catch (err) {
    next(err)
  }
}

/** GET /api/offers/:id */
export async function getOffer (req, res, next) {
  try {
    res.status(200).json(view(await findByIdOr404(Offer, req.params.id, 'Offer', withCompany)))
  } catch (err) {
    next(err)
  }
}

/** POST /api/offers: the recruiter publishes an offer (SCRUM-20). */
export async function createOffer (req, res, next) {
  try {
    const data = checkedBody(req.body, OFFER_SCHEMA)
    await assertCompanyExists(data.companyId)
    const created = await Offer.create(data)
    res.status(201).json(view(await created.populate('companyId')))
  } catch (err) {
    next(err)
  }
}

/** PUT /api/offers/:id: edit, or close with { "status": "closed" } (SCRUM-21). */
export async function updateOffer (req, res, next) {
  try {
    const offer = await findByIdOr404(Offer, req.params.id, 'Offer')
    const changes = checkedBody(req.body, OFFER_SCHEMA, { partial: true })
    if (changes.companyId !== undefined) await assertCompanyExists(changes.companyId)
    offer.set(changes)
    await offer.save()
    res.status(200).json(view(await offer.populate('companyId')))
  } catch (err) {
    next(err)
  }
}

/** DELETE /api/offers/:id: 409 while it has applications (model middleware). */
export async function deleteOffer (req, res, next) {
  try {
    const offer = await findByIdOr404(Offer, req.params.id, 'Offer')
    await offer.deleteOne()
    res.status(204).end()
  } catch (err) {
    next(err)
  }
}
