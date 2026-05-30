import express from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import BotUser from '../models/BotUser.js';
import Category from '../models/Category.js';
import Service from '../models/Service.js';
import protect from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/stats - Fetch system statistics (Admin Only)
router.get('/stats', protect, async (req, res) => {
  try {
    const totalUsers = await BotUser.countDocuments();
    const totalCategories = await Category.countDocuments();
    const totalServices = await Service.countDocuments();
    const approvedServices = await Service.countDocuments({ status: 'approved' });
    const pendingServices = await Service.countDocuments({ status: 'pending' });

    // Category breakdown
    const services = await Service.find();
    const categoryCounts = {};
    services.forEach(s => {
      if (s.category) {
        categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
      }
    });

    res.json({
      success: true,
      data: {
        totalUsers,
        totalCategories,
        totalServices,
        approvedServices,
        pendingServices,
        categoryCounts
      }
    });
  } catch (error) {
    console.error('Fetch Stats Error:', error);
    res.status(500).json({ success: false, message: 'Statistikani yuklashda xatolik yuz berdi' });
  }
});

// GET /api/bot-users - Fetch all bot users (Admin Only)
router.get('/bot-users', protect, async (req, res) => {
  try {
    const botUsers = await BotUser.find().sort({ createdAt: -1 });
    res.json({ success: true, data: botUsers });
  } catch (error) {
    console.error('Fetch Bot Users Error:', error);
    res.status(500).json({ success: false, message: 'Foydalanuvchilarni yuklashda xatolik yuz berdi' });
  }
});

// DELETE /api/bot-users/:id - Delete a bot user (Admin Only)
router.delete('/bot-users/:id', protect, async (req, res) => {
  const { id } = req.params;
  try {
    const deletedUser = await BotUser.findByIdAndDelete(id);
    if (!deletedUser) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi!' });
    }
    res.json({ success: true, message: 'Foydalanuvchi tizimdan o\'chirildi' });
  } catch (error) {
    console.error('Delete Bot User Error:', error);
    res.status(500).json({ success: false, message: 'Foydalanuvchini o\'chirishda xatolik yuz berdi' });
  }
});

// GET /api/bot-users/:chatId
router.get('/bot-users/:chatId', async (req, res) => {
  try {
    const { chatId } = req.params;
    const botUser = await BotUser.findOne({ chatId: Number(chatId) });
    if (!botUser) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    res.json({ success: true, data: botUser });
  } catch (error) {
    console.error('Fetch bot user error:', error);
    res.status(500).json({ success: false, message: 'Foydalanuvchini olishda xatolik yuz berdi' });
  }
});

// POST /api/bot-users
router.post('/bot-users', async (req, res) => {
  const { chatId, name, phone } = req.body;

  if (!chatId || !name || !phone) {
    return res.status(400).json({ success: false, message: 'Barcha ma\'lumotlarni kiriting!' });
  }

  try {
    let botUser = await BotUser.findOne({ chatId: Number(chatId) });
    if (!botUser) {
      botUser = new BotUser({
        chatId: Number(chatId),
        name,
        phone
      });
      await botUser.save();
    } else {
      botUser.name = name;
      botUser.phone = phone;
      await botUser.save();
    }

    res.status(201).json({ success: true, message: 'Foydalanuvchi muvaffaqiyatli saqlandi', data: botUser });
  } catch (error) {
    console.error('Save Bot User Error:', error);
    res.status(500).json({ success: false, message: 'Foydalanuvchini saqlashda xatolik yuz berdi' });
  }
});

// POST /api/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username va parolni kiriting!' });
  }

  try {
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Username yoki parol noto\'g\'ri!' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Username yoki parol noto\'g\'ri!' });
    }

    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      process.env.JWT_SECRET || 'yurtimiz_secret_key_123',
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Muvaffaqiyatli tizimga kirildi',
      token,
      admin: {
        id: admin._id,
        username: admin.username
      }
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Serverda xatolik yuz berdi' });
  }
});

export default router;
