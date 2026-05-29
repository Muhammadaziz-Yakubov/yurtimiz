import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const router = express.Router();

// Define local uploads folder path
const UPLOADS_DIR = path.resolve('uploads');

// Ensure uploads folder exists on route mount
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log(`\x1b[32m[Uploads] Created uploads directory: ${UPLOADS_DIR}\x1b[0m`);
}

// POST /api/upload - Receives base64 image and saves to local disk
router.post('/', async (req, res) => {
  const { image } = req.body;

  if (!image) {
    return res.status(400).json({ success: false, message: 'Rasm yuborilmadi!' });
  }

  try {
    // 1. Verify and parse base64 image formatting
    const matches = image.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    if (!matches || matches.length !== 3) {
      return res.status(400).json({ success: false, message: 'Rasm formati noto\'g\'ri! Base64 formatda yuboring.' });
    }

    const contentType = matches[1];
    const base64Data = matches[2];
    const buffer = Buffer.from(base64Data, 'base64');

    // 2. Generate unique filename
    const extension = contentType.split('/')[1] || 'jpg';
    const fileName = `${crypto.randomUUID()}.${extension}`;
    const filePath = path.join(UPLOADS_DIR, fileName);

    // 3. Write file buffer to local disk
    await fs.promises.writeFile(filePath, buffer);

    // 4. Formulate dynamic server-host URL path
    // Dynamically captures localhost, custom domains, or ngrok tunnels
    const host = req.get('host');
    const protocol = req.protocol;
    const publicUrl = `${protocol}://${host}/uploads/${fileName}`;

    res.json({
      success: true,
      url: publicUrl,
      fileName
    });

  } catch (error) {
    console.error('[Local Upload Error]:', error.message);
    res.status(500).json({ success: false, message: 'Rasm saqlashda xatolik yuz berdi.' });
  }
});

export default router;
