import mongoose from 'mongoose'

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, trim: true, lowercase: true },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('ContactMessage', contactSchema)