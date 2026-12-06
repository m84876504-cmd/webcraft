import { Router } from 'express'
import {
  stats, listUsers, setUserActive, listServices, setServiceActive,
  listOrders, listCategories, setCategoryActive, listReviews, deleteReview,
} from '../controllers/adminController.js'
import { protect, authorize } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.use(protect, authorize('admin'))

router.get('/stats', asyncHandler(stats))
router.get('/users', asyncHandler(listUsers))
router.patch('/users/:id/active', asyncHandler(setUserActive))
router.get('/services', asyncHandler(listServices))
router.patch('/services/:id/active', asyncHandler(setServiceActive))
router.get('/orders', asyncHandler(listOrders))
router.get('/categories', asyncHandler(listCategories))
router.patch('/categories/:id/active', asyncHandler(setCategoryActive))
router.get('/reviews', asyncHandler(listReviews))
router.delete('/reviews/:id', asyncHandler(deleteReview))

export default router