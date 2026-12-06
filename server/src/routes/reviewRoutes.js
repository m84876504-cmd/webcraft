import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { createReview, serviceReviews, orderReview } from '../controllers/reviewController.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

router.get('/service/:serviceId', asyncHandler(serviceReviews))
router.get('/order/:orderId', protect, asyncHandler(orderReview))

router.post(
  '/',
  protect,
  body('orderId').isMongoId().withMessage('Invalid order.'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1 to 5.').toInt(),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment is too long.'),
  check,
  asyncHandler(createReview)
)

export default router
