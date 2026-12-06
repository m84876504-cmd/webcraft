import User from '../models/User.js'
import Service from '../models/Service.js'
import Order from '../models/Order.js'
import Review from '../models/Review.js'
import Category from '../models/Category.js'

export async function stats(req, res) {
  const [users, services, orders, reviews, completed] = await Promise.all([
    User.countDocuments(),
    Service.countDocuments(),
    Order.countDocuments(),
    Review.countDocuments(),
    Order.find({ status: 'completed' }).select('price'),
  ])
  const volume = completed.reduce((sum, o) => sum + o.price, 0)
  res.json({ users, services, orders, reviews, completedOrders: completed.length, volume })
}

export async function listUsers(req, res) {
  const users = await User.find().sort('-createdAt').limit(200)
  res.json({ users })
}

export async function setUserActive(req, res) {
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({ message: 'User not found.' })
  if (String(user._id) === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot disable your own account.' })
  }
  if (user.role === 'admin') {
    return res.status(400).json({ message: 'An admin account cannot be disabled here.' })
  }
  user.isActive = Boolean(req.body.isActive)
  await user.save()
  res.json({ user })
}

export async function listServices(req, res) {
  const services = await Service.find()
    .populate('seller', 'name email')
    .populate('category', 'name')
    .sort('-createdAt')
    .limit(200)
  res.json({ services })
}

export async function setServiceActive(req, res) {
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { isActive: Boolean(req.body.isActive) },
    { new: true }
  )
  if (!service) return res.status(404).json({ message: 'Service not found.' })
  res.json({ service })
}

export async function listOrders(req, res) {
  const orders = await Order.find()
    .populate('buyer', 'name email')
    .populate('seller', 'name email')
    .sort('-createdAt')
    .limit(200)
  res.json({ orders })
}

export async function listCategories(req, res) {
  const categories = await Category.find().sort('name')
  res.json({ categories })
}

export async function setCategoryActive(req, res) {
  const category = await Category.findByIdAndUpdate(
    req.params.id,
    { isActive: Boolean(req.body.isActive) },
    { new: true }
  )
  if (!category) return res.status(404).json({ message: 'Category not found.' })
  res.json({ category })
}

export async function listReviews(req, res) {
  const reviews = await Review.find()
    .populate('buyer', 'name')
    .populate('service', 'title')
    .sort('-createdAt')
    .limit(200)
  res.json({ reviews })
}

export async function deleteReview(req, res) {
  const review = await Review.findById(req.params.id)
  if (!review) return res.status(404).json({ message: 'Review not found.' })
  const serviceId = review.service
  await review.deleteOne()

  const agg = await Review.aggregate([
    { $match: { service: serviceId } },
    { $group: { _id: '$service', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  await Service.findByIdAndUpdate(serviceId, {
    ratingAverage: agg[0] ? Math.round(agg[0].avg * 10) / 10 : 0,
    ratingCount: agg[0] ? agg[0].count : 0,
  })
  res.json({ message: 'Review deleted.' })
}