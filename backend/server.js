import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';

// Load models for seeding
import Category from './models/Category.js';
import Admin from './models/Admin.js';
import Service from './models/Service.js';

// Load routes
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import serviceRoutes from './routes/serviceRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';

// Load Telegram Bot
import './bot/telegramBot.js';

dotenv.config();

const app = express();

// Middlewares
app.use(cors({
  origin: ['https://yurtimiz.vercel.app', 'http://localhost:5173'],
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/upload', uploadRoutes);

// Root route for sanity check
app.get('/', (req, res) => {
  res.send('Yurtimiz Backend API is running...');
});

// Seed Database Function
const seedDatabase = async () => {
  try {
    // 1. Seed Categories
    const categoriesCount = await Category.countDocuments();
    if (categoriesCount === 0) {
      console.log('[Seed] Categories collection is empty. Seeding default categories...');
      const defaultCategories = [
        { name: 'Elektrik', slug: 'elektrik', icon: '⚡' },
        { name: 'Santexnik', slug: 'santexnik', icon: '🚰' },
        { name: 'Telefon ustasi', slug: 'telefon-ustasi', icon: '📱' },
        { name: 'Kompyuter ustasi', slug: 'kompyuter-ustasi', icon: '💻' },
        { name: 'Konditsioner ustasi', slug: 'konditsioner-ustasi', icon: '❄️' }
      ];
      await Category.insertMany(defaultCategories);
      console.log('\x1b[32m[Seed] Categories successfully seeded!\x1b[0m');
    }

    // 2. Seed Admin
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0) {
      console.log('[Seed] Admin collection is empty. Seeding default admin...');
      // Password shodi.19 will be hashed automatically by the Admin model's pre-save middleware
      const defaultAdmin = new Admin({
        username: 'Muhammadaziz',
        password: 'shodi.19'
      });
      await defaultAdmin.save();
      console.log('\x1b[32m[Seed] Default Admin account successfully seeded!\x1b[0m');
    }

    // 3. Seed Sample Services (Ustalar)
    const servicesCount = await Service.countDocuments();
    if (servicesCount === 0) {
      console.log('[Seed] Services (users) collection is empty. Seeding test data...');
      const defaultServices = [
        // Elektrik
        {
          name: 'Rustam Jalilov',
          phone: '+998901234567',
          telegram: '@rustam_elektrik',
          region: 'Toshkent shahri',
          experience: 8,
          category: 'elektrik',
          photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
          rating: 4.9,
          status: 'approved',
          price: '80 000 so\'m'
        },
        {
          name: 'Alisher Umarov',
          phone: '+998931112233',
          telegram: '@alisher_u',
          region: 'Samarqand',
          experience: 5,
          category: 'elektrik',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          rating: 4.7,
          status: 'approved',
          price: '70 000 so\'m'
        },
        // Santexnik
        {
          name: 'Sardor Alimov',
          phone: '+998946789012',
          telegram: '@sardor_santexnik',
          region: 'Toshkent shahri',
          experience: 6,
          category: 'santexnik',
          photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
          rating: 4.8,
          status: 'approved',
          price: '90 000 so\'m'
        },
        {
          name: 'Jasur Karimov',
          phone: '+998993334455',
          telegram: '@jasur_k',
          region: 'Buxoro',
          experience: 4,
          category: 'santexnik',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          rating: 4.6,
          status: 'approved',
          price: '60 000 so\'m'
        },
        // Telefon ustasi
        {
          name: 'Bobur Sobirov',
          phone: '+998904567890',
          telegram: '@bobur_fix',
          region: 'Toshkent shahri',
          experience: 7,
          category: 'telefon-ustasi',
          photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
          rating: 5.0,
          status: 'approved',
          price: '100 000 so\'m'
        },
        {
          name: 'Farhod Rahimov',
          phone: '+998952223344',
          telegram: '@farhod_phone',
          region: 'Farg\'ona',
          experience: 3,
          category: 'telefon-ustasi',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          rating: 4.5,
          status: 'approved',
          price: '50 000 so\'m'
        },
        // Kompyuter ustasi
        {
          name: 'Sanjar G\'ofurov',
          phone: '+998912345678',
          telegram: '@sanjar_it',
          region: 'Toshkent shahri',
          experience: 9,
          category: 'kompyuter-ustasi',
          photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
          rating: 4.9,
          status: 'approved',
          price: '120 000 so\'m'
        },
        {
          name: 'Elyor Tojiyev',
          phone: '+998977778899',
          telegram: '@elyor_comp',
          region: 'Namangan',
          experience: 5,
          category: 'kompyuter-ustasi',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          rating: 4.8,
          status: 'approved',
          price: '85 000 so\'m'
        },
        // Konditsioner ustasi
        {
          name: 'Sherzod Xasanov',
          phone: '+998908889900',
          telegram: '@sherzod_ac',
          region: 'Toshkent shahri',
          experience: 6,
          category: 'konditsioner-ustasi',
          photo: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?w=150',
          rating: 4.7,
          status: 'approved',
          price: '110 000 so\'m'
        },
        {
          name: 'Temur Qosimov',
          phone: '+998901110022',
          telegram: '@temur_ref',
          region: 'Andijon',
          experience: 10,
          category: 'konditsioner-ustasi',
          photo: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150',
          rating: 4.9,
          status: 'approved',
          price: '100 000 so\'m'
        }
      ];
      await Service.insertMany(defaultServices);
      console.log('\x1b[32m[Seed] Test service providers successfully seeded!\x1b[0m');
    }
  } catch (error) {
    console.error('[Seed] Database seeding error:', error.message);
  }
};

// Start Server
const PORT = process.env.PORT || 5000;

const start = async () => {
  // Connect to DB
  await connectDB();

  // Run database seeds
  await seedDatabase();

  app.listen(PORT, () => {
    console.log(`\x1b[35m[Server] Running on port ${PORT}\x1b[0m`);
  });
};

start();
