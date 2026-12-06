import Notification from '../models/Notification.js'

export async function myNotifications(req, res) {
  const notifications = await Notification.find({ user: req.user._id }).sort('-createdAt').limit(30)
  const unread = await Notification.countDocuments({ user: req.user._id, read: false })
  res.json({ notifications, unread })
}

export async function markAllRead(req, res) {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true })
  res.json({ message: 'Ok' })
}