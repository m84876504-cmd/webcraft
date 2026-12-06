import 'dotenv/config'
import mongoose from 'mongoose'
import User from '../models/User.js'
import Category from '../models/Category.js'

const categories = [
  'Web Development',
  'Graphic Design',
  'SEO',
  'Content Writing',
  'Digital Marketing',
  'Mobile Apps',
  '3D Modeling',
  'AI Chatbot',
  'Chatbot Development',
]

const slugify = (s) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function run() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, MONGO_URI } = process.env
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 10) {
    console.error('.env mein ADMIN_EMAIL aur ADMIN_PASSWORD (10+ characters) likhein.')
    process.exit(1)
  }

  await mongoose.connect(MONGO_URI)

  const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() })
  if (existing) {
    console.log('Admin pehle se maujood hai.')
  } else {
    await User.create({
      name: 'Admin',
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: 'admin',
    })
    console.log('Admin ban gaya.')
  }

  for (const name of categories) {
    const slug = slugify(name)
    const found = await Category.findOne({ slug })
    if (!found) {
      await Category.create({ name, slug })
      console.log('Category bani:', name)
    }
  }

  await mongoose.disconnect()
  console.log('Seed mukammal.')
}

run().catch((err) => {
  console.error('Seed fail:', err.message)
  process.exit(1)
})