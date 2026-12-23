/**
 * /api/companies: Company Management (SCRUM-11, story SCRUM-40).
 *  GET    /             200 list (filter ?city=)
 *  GET    /:id          200 | 404
 *  GET    /:id/offers   200 offers of this company (SCRUM-34) | 404
 *  POST   /             201 | 400
 *  PUT    /:id          200 | 400 | 404   (company info, contacts)
 *  DELETE /:id          204 | 404 | 409 company still has offers
 */
import express from 'express'
import {
  listCompanies, getCompany, listCompanyOffers, createCompany, updateCompany, deleteCompany
} from '../controllers/company.controller.js'

const router = express.Router()

router.get('/', listCompanies)
router.get('/:id', getCompany)
router.get('/:id/offers', listCompanyOffers)
router.post('/', createCompany)
router.put('/:id', updateCompany)
router.delete('/:id', deleteCompany)

export default router
