import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import { listCategories, createCategory } from '../controllers/categoryController.js'
import { protect, authorize } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

router.get('/', asyncHandler(listCategories))

router.post(
  '/',
  protect,
  authorize('admin'),
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Category name must be 2 to 60 characters.'),
  body('description').optional().trim().isLength({ max: 300 }),
  check,
  asyncHandler(createCategory)
)

export default router