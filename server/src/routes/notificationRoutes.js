import { Router } from 'express'
import { myNotifications, markAllRead } from '../controllers/notificationController.js'
import { protect } from '../middleware/auth.js'
import { asyncHandler } from '../utils/asyncHandler.js'

const router = Router()

router.use(protect)
router.get('/', asyncHandler(myNotifications))
router.patch('/read-all', asyncHandler(markAllRead))

export default router