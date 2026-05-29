import express from 'express';
import Category from '../models/Category.js';

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find().sort({ createdAt: 1 });
    res.json({ success: true, data: categories });
  } catch (error) {
    console.error('Fetch Categories Error:', error);
    res.status(500).json({ success: false, message: 'Kategoriyalarni yuklashda xatolik yuz berdi' });
  }
});

export default router;
