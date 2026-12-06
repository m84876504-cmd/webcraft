import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema(
  {
    service: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    price: { type: Number, required: true },
    deliveryDays: { type: Number, required: true },
    requirements: { type: String, trim: true, maxlength: 3000, default: '' },
    deliveryMessage: { type: String, trim: true, maxlength: 3000, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'delivered', 'completed', 'cancelled'],
      default: 'pending',
    },
    paymentStatus: { type: String, enum: ['unpaid', 'test_paid'], default: 'unpaid' },
  },
  { timestamps: true }
)

export default mongoose.model('Order', orderSchema)