import Review from '../models/Review.js'
import Order from '../models/Order.js'
import Service from '../models/Service.js'
import { notify } from '../utils/notify.js'

export async function createReview(req, res) {
  const { orderId, rating, comment } = req.body
  const order = await Order.findById(orderId)
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  if (String(order.buyer) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Only the buyer can leave a review.' })
  }
  if (order.status !== 'completed') {
    return res.status(400).json({ message: 'A review can only be left on a completed order.' })
  }
  if (await Review.findOne({ order: order._id })) {
    return res.status(409).json({ message: 'This order has already been reviewed.' })
  }

  const review = await Review.create({
    order: order._id,
    service: order.service,
    buyer: req.user._id,
    rating,
    comment: comment || '',
  })

  const stats = await Review.aggregate([
    { $match: { service: order.service } },
    { $group: { _id: '$service', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ])
  if (stats[0]) {
    await Service.findByIdAndUpdate(order.service, {
      ratingAverage: Math.round(stats[0].avg * 10) / 10,
      ratingCount: stats[0].count,
    })
  }

  await notify(order.seller, `Your service received a ${rating}-star review.`, `/services/${order.service}`)
  res.status(201).json({ review })
}

export async function serviceReviews(req, res) {
  const reviews = await Review.find({ service: req.params.serviceId })
    .populate('buyer', 'name')
    .sort('-createdAt')
    .limit(50)
  res.json({ reviews })
}

export async function orderReview(req, res) {
  const order = await Order.findById(req.params.orderId)
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  const uid = String(req.user._id)
  if (String(order.buyer) !== uid && String(order.seller) !== uid && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'This order is not yours.' })
  }
  const review = await Review.findOne({ order: order._id })
  res.json({ review })
}
