/**
 * /api/offers: Internship Offer Management (SCRUM-7, story SCRUM-41).
 *  GET    /       200 list, search ?q= and filters ?location= ?field= ?status= ?companyId=
 *  GET    /:id    200 | 404
 *  POST   /       201 | 400 invalid body | 404 unknown company
 *  PUT    /:id    200 | 400 | 404   (edit, or close with { "status": "closed" })
 *  DELETE /:id    204 | 404 | 409 offer still has applications
 * Everyone signed in can read. A recruiter only manages the offers of their company.
 */
import express from 'express'
import { listOffers, getOffer, createOffer, updateOffer, deleteOffer } from '../controllers/offer.controller.js'
import { authorize } from '../middleware/auth.js'
import { ROLES } from '../utils/roles.js'

const { RECRUITER, ADMIN } = ROLES
const router = express.Router()

router.get('/', listOffers)
router.get('/:id', getOffer)
router.post('/', authorize(RECRUITER, ADMIN), createOffer)
router.put('/:id', authorize(RECRUITER, ADMIN), updateOffer)
router.delete('/:id', authorize(RECRUITER, ADMIN), deleteOffer)

export default router
