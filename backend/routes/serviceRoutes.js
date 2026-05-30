import express from 'express';
import Service from '../models/Service.js';
import protect from '../middleware/authMiddleware.js';
import { notifyAdminNewService } from '../bot/telegramBot.js';

const router = express.Router();

// GET /api/services - Fetch all services (Admin Only)
router.get('/', protect, async (req, res) => {
  try {
    const services = await Service.find().sort({ createdAt: -1 });
    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Fetch All Services Error:', error);
    res.status(500).json({ success: false, message: 'Ustalarni yuklashda xatolik yuz berdi' });
  }
});

// GET /api/services/featured - Fetch featured approved service providers
router.get('/featured', async (req, res) => {
  try {
    const services = await Service.find({ status: 'approved' })
      .sort({ rating: -1, createdAt: -1 })
      .limit(6);
    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Fetch Featured Services Error:', error);
    res.status(500).json({ success: false, message: 'Tavsiya etilganlarni yuklashda xatolik yuz berdi' });
  }
});

// GET /api/services/:category - Fetch all service providers (ustalar) by category slug
router.get('/:category', async (req, res) => {
  const { category } = req.params;
  try {
    const services = await Service.find({ 
      category: category.toLowerCase(), 
      status: 'approved' 
    }).sort({ rating: -1, createdAt: -1 });
    res.json({ success: true, data: services });
  } catch (error) {
    console.error('Fetch Services Error:', error);
    res.status(500).json({ success: false, message: 'Ustalarni yuklashda xatolik yuz berdi' });
  }
});

// POST /api/services - Add a new usta (Public & Admin)
router.post('/', async (req, res) => {
  const { name, phone, telegram, region, experience, category, photo, rating, description, telegramChatId, price } = req.body;

  if (!name || !phone || !telegram || !region || experience === undefined || !category) {
    return res.status(400).json({ success: false, message: 'Barcha majburiy maydonlarni to\'ldiring!' });
  }

  try {
    const newService = new Service({
      name,
      phone,
      telegram: telegram.startsWith('@') ? telegram : `@${telegram}`,
      region,
      experience: Number(experience),
      category: category.toLowerCase(),
      photo: photo || '',
      description: description || '',
      rating: rating ? Number(rating) : 5.0,
      telegramChatId: telegramChatId || '',
      price: price || '80 000 so\'m',
      status: 'approved' // Set to approved by default for instant local display
    });

    const savedService = await newService.save();

    // Notify the admin via Telegram Bot (Chat ID 6620142322)
    await notifyAdminNewService(savedService);

    res.status(201).json({ success: true, message: 'Usta muvaffaqiyatli qo\'shildi va admin tasdiqloviga yuborildi.', data: savedService });
  } catch (error) {
    console.error('Create Service Error:', error);
    res.status(500).json({ success: false, message: 'Usta qo\'shishda xatolik yuz berdi' });
  }
});

// PUT /api/services/:id - Update an usta (Admin Only)
router.put('/:id', protect, async (req, res) => {
  const { id } = req.params;
  const { name, phone, telegram, region, experience, category, photo, rating, description, status, price } = req.body;

  try {
    const service = await Service.findById(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Usta topilmadi!' });
    }

    if (name) service.name = name;
    if (phone) service.phone = phone;
    if (telegram) service.telegram = telegram.startsWith('@') ? telegram : `@${telegram}`;
    if (region) service.region = region;
    if (experience !== undefined) service.experience = Number(experience);
    if (category) service.category = category.toLowerCase();
    if (photo !== undefined) service.photo = photo;
    if (description !== undefined) service.description = description;
    if (rating !== undefined) service.rating = Number(rating);
    if (status) service.status = status;
    if (price) service.price = price;

    const updatedService = await service.save();
    res.json({ success: true, message: 'Usta ma\'lumotlari yangilandi', data: updatedService });
  } catch (error) {
    console.error('Update Service Error:', error);
    res.status(500).json({ success: false, message: 'Ma\'lumotlarni yangilashda xatolik yuz berdi' });
  }
});

// DELETE /api/services/:id - Delete an usta (Admin Only)
router.delete('/:id', protect, async (req, res) => {
  const { id } = req.params;
  try {
    const service = await Service.findByIdAndDelete(id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Usta topilmadi!' });
    }
    res.json({ success: true, message: 'Usta tizimdan muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    console.error('Delete Service Error:', error);
    res.status(500).json({ success: false, message: 'Usta o\'chirishda xatolik yuz berdi' });
  }
});

export default router;
