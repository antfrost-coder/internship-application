/**
 * /api/offers: Internship Offer Management (SCRUM-7, story SCRUM-41).
 *  GET    /       200 list, search ?q= and filters ?location= ?field= ?status= ?companyId=
 *  GET    /:id    200 | 404
 *  POST   /       201 | 400 invalid body | 404 unknown company
 *  PUT    /:id    200 | 400 | 404   (edit, or close with { "status": "closed" })
 *  DELETE /:id    204 | 404 | 409 offer still has applications
 */
import express from 'express'
import { listOffers, getOffer, createOffer, updateOffer, deleteOffer } from '../controllers/offer.controller.js'

const router = express.Router()

router.get('/', listOffers)
router.get('/:id', getOffer)
router.post('/', createOffer)
router.put('/:id', updateOffer)
router.delete('/:id', deleteOffer)

export default router
