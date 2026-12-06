import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import rateLimit from 'express-rate-limit'
import ContactMessage from '../models/ContactMessage.js'
import { protect, authorize } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { message: 'Too many messages. Please try again later.' },
})

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

router.post(
  '/',
  limiter,
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters.'),
  body('email').isEmail().withMessage('Enter a valid email.').normalizeEmail(),
  body('message').trim().isLength({ min: 10, max: 2000 }).withMessage('Message must be 10 to 2000 characters.'),
  check,
  asyncHandler(async (req, res) => {
    const { name, email, message } = req.body
    await ContactMessage.create({ name, email, message })
    res.status(201).json({ message: 'Message sent. Thank you!' })
  })
)

router.get(
  '/',
  protect,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const messages = await ContactMessage.find().sort('-createdAt').limit(200)
    res.json({ messages })
  })
)

export default router