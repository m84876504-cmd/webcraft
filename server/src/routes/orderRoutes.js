import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { createOrder, myOrders, getOrder, updateStatus, payOrder } from '../controllers/orderController.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

router.use(protect)

router.post(
  '/',
  body('serviceId').isMongoId().withMessage('Invalid service.'),
  body('requirements').optional().trim().isLength({ max: 3000 }).withMessage('Requirements are too long.'),
  check,
  asyncHandler(createOrder)
)

router.get('/', asyncHandler(myOrders))
router.post('/:id/pay', asyncHandler(payOrder))
router.get('/:id', asyncHandler(getOrder))

router.patch(
  '/:id/status',
  body('status').isIn(['in_progress', 'delivered', 'completed', 'cancelled']).withMessage('Invalid status.'),
  check,
  asyncHandler(updateStatus)
)

export default router