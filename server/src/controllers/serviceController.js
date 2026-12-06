import Service from '../models/Service.js'
import Category from '../models/Category.js'

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export async function listServices(req, res) {
  const { search, category, sort = 'newest', page = 1, limit = 9 } = req.query
  const filter = { isActive: true }

  if (search) filter.title = { $regex: escapeRegex(String(search).slice(0, 80)), $options: 'i' }

  if (category) {
    const cat = await Category.findOne({ slug: String(category) })
    filter.category = cat ? cat._id : null
  }

  const sorts = {
    newest: '-createdAt',
    'price-asc': 'price',
    'price-desc': '-price',
    rating: '-ratingAverage',
  }

  const pageNum = Math.max(1, parseInt(page) || 1)
  const limitNum = Math.min(24, Math.max(1, parseInt(limit) || 9))

  const [services, total] = await Promise.all([
    Service.find(filter)
      .populate('category', 'name slug')
      .populate('seller', 'name')
      .sort(sorts[sort] || sorts.newest)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Service.countDocuments(filter),
  ])

  res.json({
    services,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
  })
}

export async function getService(req, res) {
  const service = await Service.findById(req.params.id)
    .populate('category', 'name slug')
    .populate('seller', 'name createdAt')
  if (!service || !service.isActive) {
    return res.status(404).json({ message: 'Service not found.' })
  }
  res.json({ service })
}

export async function createService(req, res) {
  const { title, description, category, price, deliveryDays } = req.body
  const cat = await Category.findById(category)
  if (!cat) return res.status(400).json({ message: 'Invalid category.' })

  const service = await Service.create({
    title,
    description,
    category,
    price,
    deliveryDays,
    seller: req.user._id,
  })
  res.status(201).json({ service })
}

export async function updateService(req, res) {
  const service = await Service.findById(req.params.id)
  if (!service) return res.status(404).json({ message: 'Service not found.' })
  if (String(service.seller) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'This service is not yours.' })
  }

  const { title, description, category, price, deliveryDays, isActive } = req.body
  if (title !== undefined) service.title = title
  if (description !== undefined) service.description = description
  if (category !== undefined) {
    const cat = await Category.findById(category)
    if (!cat) return res.status(400).json({ message: 'Invalid category.' })
    service.category = category
  }
  if (price !== undefined) service.price = price
  if (deliveryDays !== undefined) service.deliveryDays = deliveryDays
  if (isActive !== undefined) service.isActive = isActive

  await service.save()
  res.json({ service })
}

export async function deleteService(req, res) {
  const service = await Service.findById(req.params.id)
  if (!service) return res.status(404).json({ message: 'Service not found.' })
  if (String(service.seller) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'This service is not yours.' })
  }
  await service.deleteOne()
  res.json({ message: 'Service deleted.' })
}

export async function myServices(req, res) {
  const services = await Service.find({ seller: req.user._id })
    .populate('category', 'name slug')
    .sort('-createdAt')
  res.json({ services })
}