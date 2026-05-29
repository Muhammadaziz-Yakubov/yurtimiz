import mongoose from 'mongoose';

const botUserSchema = new mongoose.Schema({
  chatId: {
    type: Number,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  phone: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true,
  collection: 'bot_users'
});

const BotUser = mongoose.model('BotUser', botUserSchema);
export default BotUser;
