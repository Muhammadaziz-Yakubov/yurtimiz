# Yurtimiz — Mahalla Xizmatlari Platformasi (Telegram Web App + Web)

Ushbu loyiha professional darajadagi, mobil moslashuvchan (mobile-first), o'ta zamonaviy va chiroyli dizaynga ega **Telegram Web App** va **Web platforma** hisoblanib, mahalla/hudud xizmatlarini (usta va servislarni) birlashtiradi.

---

## 🚀 Texnologiyalar

- **Frontend:** React, Tailwind CSS, Vite, Lucide Icons, Canvas Confetti
- **Backend:** Node.js, Express, MongoDB (Mongoose)
- **Telegram Bot Integration:** Node Telegram Bot API (`node-telegram-bot-api`)
- **Native Integration:** Telegram Web App SDK

---

## 📁 Loyiha Tuzilishi

Loyiha monorepo ko'rinishida tuzilgan bo'lib, ikkita asosiy qismdan iborat:

```
Yurtimiz/
├── backend/
│   ├── config/db.js               # MongoDB ulanishi
│   ├── models/                    # Mongoose modellari (Category, Service, Admin)
│   ├── middleware/                # JWT himoyalovchi middleware
│   ├── routes/                    # API yo'nalishlari (auth, categories, services)
│   ├── bot/telegramBot.js         # Telegram Bot integratsiyasi
│   ├── server.js                  # Asosiy Express server va Seed tizimi
│   ├── package.json               # Backend bog'liqliklar
│   └── .env                       # Backend konfiguratsiyasi (secret keys va portlar)
├── frontend/
│   ├── src/
│   │   ├── components/            # Header, ServiceCard, Modal va boshqalar
│   │   ├── pages/                 # Home, CategoryPage, AdminLogin, AdminDashboard
│   │   ├── App.jsx                # Router va boshlang'ich sozlamalar
│   │   ├── index.css              # Tailwind import va maxsus stillar
│   │   └── main.jsx               # React boshlang'ich nuqtasi
│   ├── index.html                 # Asosiy HTML (Telegram Web App SDK bilan)
│   ├── vite.config.js             # Vite va API Proxy sozlamalari
│   ├── tailwind.config.js         # Tailwind ranglar va fontlar konfiguratsiyasi
│   └── package.json               # Frontend bog'liqliklar
└── README.md                      # Qo'llanma (ushbu fayl)
```

---

## 🛠️ O'rnatish va Ishga Tushirish

Loyihani kompyuteringizda ishga tushirish uchun quyidagi bosqichlarni bajaring:

### 1. MongoDB ni sozlash
Loyiha ishlashi uchun MongoDB kerak bo'ladi.
- Agar kompyuteringizda MongoDB o'rnatilgan bo'lsa, u avtomatik ravishda `mongodb://127.0.0.1:27017/yurtimiz` manziliga ulanadi.
- Yoki [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) orqali klaster yaratib, ulanish havolasini (URI) `backend/.env` faylidagi `MONGODB_URI` maydoniga yozishingiz mumkin.

### 2. Telegram Botni sozlash
1. Telegramda [@BotFather](https://t.me/BotFather) botiga kiring.
2. `/newbot` buyrug'ini bering va yangi bot yarating (masalan: `Yurtimiz Usta bot`).
3. Bot yaratilgach sizga berilgan **HTTP API Token**ni nusxalab oling.
4. `backend/.env` faylidagi `TELEGRAM_BOT_TOKEN` parametriga joylashtiring.

### 3. Backendni ishga tushirish
1. Terminal orqali `backend` papkasiga kiring:
   ```bash
   cd backend
   ```
2. Kerakli modullarni o'rnating:
   ```bash
   npm install
   ```
3. Serverni ishga tushiring:
   ```bash
   npm start
   ```
   *Eslatma: Server birinchi marta ishga tushganda ma'lumotlar bazasiga avtomatik ravishda test kategoriyalar, default admin hisobi va test usta profillari (**Database Seed**) yuklanadi!*

### 4. Frontendni ishga tushirish
1. Boshqa yangi terminal oynasini ochib `frontend` papkasiga kiring:
   ```bash
   cd frontend
   ```
2. Kerakli modullarni o'rnating:
   ```bash
   npm install
   ```
3. Vite loyihani ishga tushiring:
   ```bash
   npm run dev
   ```
   *Loyiha brauzerda `http://localhost:5173` manzilida ochiladi.*

---

## 🌐 Telegram Bot va Web App ni ulash (HTTPS sozlash)

Telegram Web App bot ichida ishlashi uchun u **HTTPS (xavfsiz havola)** orqali ochilishi shart. Mahalliy kompyuterda buni sinash uchun `ngrok` yoki `localtunnel` dan foydalanish tavsiya etiladi.

### Bosqichma-bosqich yo'riqnoma:
1. `ngrok` dasturini o'rnating va ishga tushiring:
   ```bash
   ngrok http 5173
   ```
2. `ngrok` sizga taqdim etgan xavfsiz havolani (masalan: `https://abcd-12-34.ngrok-free.app`) nusxalab oling.
3. `backend/.env` faylini oching va `WEB_APP_URL` manzilini o'sha havola bilan yangilang:
   ```env
   WEB_APP_URL=https://abcd-12-34.ngrok-free.app
   ```
4. Backend serverini o'chirib qayta ishga tushiring.
5. Telegramda [@BotFather](https://t.me/BotFather) botiga kiring:
   - `/newapp` buyrug'ini yuboring.
   - O'zingiz yaratgan usta botni tanlang.
   - Web App uchun rasm va nom bering.
   - Web App URL manzili so'ralganda, `ngrok` bergan **HTTPS** havolani yuboring.
   - Web App uchun qisqa nom (short_name) bering.
6. Tayyor! Endi yaratilgan Web App botingizda `/start` tugmasini bosganingizda **"Open Web App"** tugmasi orqali bot ichida bevosita ishlaydi.

---

## 🚀 Deploy qilish uchun tayyor konfiguratsiya

Loyiha allaqachon Vercel (frontend) va Render (backend) uchun tayyor holatda:

### Frontend (Vercel)
1. GitHub repo ni Vercelga ulang.
2. Project Root sifatida `frontend/` papkasini tanlang.
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Environment Variables:
   - `VITE_API_BASE_URL=https://your-backend-url.onrender.com`

### Backend (Render)
1. Renderda yangi Web Service yaratish.
2. Repo root sifatida `Yurtimiz` papkasini tanlang.
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment Variables:
   - `MONGODB_URI=...`
   - `TELEGRAM_BOT_TOKEN=...`
   - `WEB_APP_URL=https://your-frontend-url.vercel.app`
   - `JWT_SECRET=...`

### GitHub Actions
- `.github/workflows/ci.yml` faylida frontend va backend build tekshiruvlari avtomatik ishlaydi.

> Eslatma: `backend/.env` va `frontend/.env` ni GitHub/Render/Vercelga jo'natmaslik kerak; faqat Render/Vercel dashboardidagi environment variables ga yozing.