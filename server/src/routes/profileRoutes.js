import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import rateLimit from 'express-rate-limit'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'Too many attempts. Please try again later.' },
})

const check = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}

const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role })

router.use(protect)

router.patch(
  '/',
  body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Name must be 2 to 60 characters.'),
  check,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id)
    user.name = req.body.name
    await user.save()
    res.json({ user: publicUser(user) })
  })
)

router.patch(
  '/password',
  limiter,
  body('currentPassword').notEmpty().withMessage('Enter your current password.'),
  body('newPassword').isLength({ min: 8, max: 100 }).withMessage('New password must be at least 8 characters.'),
  check,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select('+password')
    const ok = await user.matchPassword(req.body.currentPassword)
    if (!ok) return res.status(400).json({ message: 'Current password is incorrect.' })
    if (req.body.currentPassword === req.body.newPassword) {
      return res.status(400).json({ message: 'New password must be different.' })
    }
    user.password = req.body.newPassword
    await user.save()
    res.json({ message: 'Password changed.' })
  })
)

export default router