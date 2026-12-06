import Order from '../models/Order.js'
import Service from '../models/Service.js'
import { notify } from '../utils/notify.js'

const populateOrder = (q) =>
  q.populate('buyer', 'name email').populate('seller', 'name email')

export async function createOrder(req, res) {
  const { serviceId, requirements } = req.body
  const service = await Service.findById(serviceId)
  if (!service || !service.isActive) {
    return res.status(404).json({ message: 'Service not found.' })
  }
  if (String(service.seller) === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot order your own service.' })
  }

  const order = await Order.create({
    service: service._id,
    buyer: req.user._id,
    seller: service.seller,
    title: service.title,
    price: service.price,
    deliveryDays: service.deliveryDays,
    requirements: requirements || '',
  })

  await notify(service.seller, `New order received: ${service.title}`, `/orders/${order._id}`)
  res.status(201).json({ order })
}

export async function myOrders(req, res) {
  const role = req.query.as === 'seller' ? 'seller' : 'buyer'
  const orders = await populateOrder(
    Order.find({ [role]: req.user._id }).sort('-createdAt')
  )
  res.json({ orders })
}

export async function getOrder(req, res) {
  const order = await populateOrder(Order.findById(req.params.id))
  if (!order) return res.status(404).json({ message: 'Order not found.' })

  const uid = String(req.user._id)
  const involved = String(order.buyer._id) === uid || String(order.seller._id) === uid
  if (!involved && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'This order is not yours.' })
  }
  res.json({ order })
}

const transitions = {
  pending: { seller: ['in_progress', 'cancelled'], buyer: ['cancelled'] },
  in_progress: { seller: ['delivered'], buyer: [] },
  delivered: { buyer: ['completed', 'in_progress'], seller: [] },
}

const statusText = {
  in_progress: 'was accepted',
  delivered: 'was delivered',
  completed: 'was approved',
  cancelled: 'was cancelled',
}

export async function updateStatus(req, res) {
  const { status, deliveryMessage } = req.body
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found.' })

  const uid = String(req.user._id)
  let who = null
  if (String(order.buyer) === uid) who = 'buyer'
  else if (String(order.seller) === uid) who = 'seller'
  else return res.status(403).json({ message: 'This order is not yours.' })

  if (status === 'in_progress' && order.status === 'pending' && order.paymentStatus !== 'test_paid') {
    return res.status(400).json({ message: 'The buyer has not paid yet.' })
  }
  const allowed = transitions[order.status]?.[who] || []
  if (!allowed.includes(status)) {
    return res.status(400).json({ message: 'This status change is not allowed right now.' })
  }

  if (status === 'delivered') {
    if (!deliveryMessage || deliveryMessage.trim().length < 5) {
      return res.status(400).json({ message: 'Enter a delivery message.' })
    }
    order.deliveryMessage = deliveryMessage.trim()
  }

  order.status = status
  await order.save()

  const other = who === 'buyer' ? order.seller : order.buyer
  const text = status === 'in_progress' && who === 'buyer'
    ? `Buyer requested a revision: ${order.title}`
    : `Order "${order.title}" ${statusText[status]}.`
  await notify(other, text, `/orders/${order._id}`)

  res.json({ order })
}
export async function payOrder(req, res) {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found.' })
  if (String(order.buyer) !== String(req.user._id)) {
    return res.status(403).json({ message: 'This order is not yours.' })
  }
  if (order.status !== 'pending') {
    return res.status(400).json({ message: 'This order can no longer be paid.' })
  }
  if (order.paymentStatus === 'test_paid') {
    return res.status(400).json({ message: 'This order is already paid.' })
  }
  // TEST MODE: no real payment provider is called. Replace this block with Stripe later.
  order.paymentStatus = 'test_paid'
  await order.save()
  await notify(order.seller, `Test payment received for: ${order.title}`, `/orders/${order._id}`)
  res.json({ order })
}