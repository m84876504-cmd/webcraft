import Category from '../models/Category.js'

export async function listCategories(req, res) {
  const categories = await Category.find({ isActive: true }).sort('name')
  res.json({ categories })
}

export async function createCategory(req, res) {
  const { name, description } = req.body
  const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const exists = await Category.findOne({ $or: [{ name }, { slug }] })
  if (exists) return res.status(409).json({ message: 'This category already exists.' })
  const category = await Category.create({ name, slug, description })
  res.status(201).json({ category })
}