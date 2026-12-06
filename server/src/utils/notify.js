import Notification from '../models/Notification.js'

export async function notify(userId, message, link = '') {
  try {
    await Notification.create({ user: userId, message, link })
  } catch (err) {
    console.error('Notification fail:', err.message)
  }
}