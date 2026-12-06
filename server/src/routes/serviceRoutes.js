import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import {
  listServices, getService, createService, updateService, deleteService, myServices,
} from '../controllers/serviceController.js'
import { protect, authorize } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

const rules = [
  body('title').trim().isLength({ min: 10, max: 120 }).withMessage('Title must be 10 to 120 characters.'),
  body('description').trim().isLength({ min: 30, max: 3000 }).withMessage('Description must be at least 30 characters.'),
  body('category').isMongoId().withMessage('Choose a category.'),
  body('price').isFloat({ min: 5, max: 100000 }).withMessage('Price must be between 5 and 100000.').toFloat(),
  body('deliveryDays').isInt({ min: 1, max: 90 }).withMessage('Delivery must be 1 to 90 days.').toInt(),
]

router.get('/', asyncHandler(listServices))
router.get('/mine', protect, authorize('seller', 'admin'), asyncHandler(myServices))
router.get('/:id', asyncHandler(getService))

router.post('/', protect, authorize('seller', 'admin'), rules, check, asyncHandler(createService))
router.put('/:id', protect, authorize('seller', 'admin'), asyncHandler(updateService))
router.delete('/:id', protect, authorize('seller', 'admin'), asyncHandler(deleteService))

export default router