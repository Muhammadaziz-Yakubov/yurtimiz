import express from 'express';
import Category from '../models/Category.js';
import protect from '../middleware/authMiddleware.js';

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

// POST /api/categories - Create (Admin Only)
router.post('/', protect, async (req, res) => {
  const { name, slug, icon } = req.body;
  if (!name || !slug || !icon) {
    return res.status(400).json({ success: false, message: 'Barcha maydonlarni to\'ldiring!' });
  }
  try {
    const exists = await Category.findOne({ slug: slug.toLowerCase() });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Bunday slug bilan kategoriya mavjud!' });
    }
    const newCategory = new Category({ name, slug: slug.toLowerCase(), icon });
    await newCategory.save();
    res.status(201).json({ success: true, message: 'Kategoriya muvaffaqiyatli yaratildi', data: newCategory });
  } catch (error) {
    console.error('Create Category Error:', error);
    res.status(500).json({ success: false, message: 'Kategoriya yaratishda xatolik yuz berdi' });
  }
});

// PUT /api/categories/:id - Update (Admin Only)
router.put('/:id', protect, async (req, res) => {
  const { id } = req.params;
  const { name, slug, icon } = req.body;
  try {
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi!' });
    }
    if (name) category.name = name;
    if (slug) category.slug = slug.toLowerCase();
    if (icon) category.icon = icon;
    
    await category.save();
    res.json({ success: true, message: 'Kategoriya muvaffaqiyatli yangilandi', data: category });
  } catch (error) {
    console.error('Update Category Error:', error);
    res.status(500).json({ success: false, message: 'Kategoriyani yangilashda xatolik yuz berdi' });
  }
});

// DELETE /api/categories/:id - Delete (Admin Only)
router.delete('/:id', protect, async (req, res) => {
  const { id } = req.params;
  try {
    const category = await Category.findByIdAndDelete(id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Kategoriya topilmadi!' });
    }
    res.json({ success: true, message: 'Kategoriya muvaffaqiyatli o\'chirildi' });
  } catch (error) {
    console.error('Delete Category Error:', error);
    res.status(500).json({ success: false, message: 'Kategoriyani o\'chirishda xatolik yuz berdi' });
  }
});

export default router;
