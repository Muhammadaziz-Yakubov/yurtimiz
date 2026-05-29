import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  },
  telegram: {
    type: String,
    required: true,
    trim: true
  },
  region: {
    type: String,
    required: true,
    trim: true
  },
  experience: {
    type: Number,
    required: true,
    min: 0
  },
  category: {
    type: String, // Stored as the category slug for ease of querying
    required: true,
    trim: true,
    lowercase: true
  },
  photo: {
    type: String, // URL or base64 representation of the image
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  rating: {
    type: Number,
    default: 5.0,
    min: 1.0,
    max: 5.0
  },
  telegramChatId: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  price: {
    type: String,
    default: '80 000 so\'m'
  }
}, {
  timestamps: true,
  collection: 'users' // Mapped to the users collection as requested
});

const Service = mongoose.model('Service', serviceSchema);
export default Service;
