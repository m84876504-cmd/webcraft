import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' })

const publicUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  role: u.role,
})

export async function register(req, res) {
  const { name, email, password, role } = req.body
  const safeRole = role === 'seller' ? 'seller' : 'buyer'

  const exists = await User.findOne({ email })
  if (exists) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }

  const user = await User.create({ name, email, password, role: safeRole })
  res.status(201).json({ token: signToken(user._id), user: publicUser(user) })
}

export async function login(req, res) {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ message: 'Incorrect email or password.' })
  }
  if (!user.isActive) {
    return res.status(403).json({ message: 'This account has been disabled.' })
  }
  res.json({ token: signToken(user._id), user: publicUser(user) })
}

export function me(req, res) {
  res.json({ user: publicUser(req.user) })
}