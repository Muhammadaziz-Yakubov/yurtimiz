import TelegramBot from 'node-telegram-bot-api';
import dotenv from 'dotenv';
import BotUser from '../models/BotUser.js';
import Category from '../models/Category.js';
import Service from '../models/Service.js';

dotenv.config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const webAppUrl = process.env.WEB_APP_URL || 'https://yurtimiz.vercel.app';
const ADMIN_CHAT_ID = 6620142322;

let bot = null;

if (!token || token === 'YOUR_TELEGRAM_BOT_TOKEN_HERE') {
  console.log('\x1b[33m[Telegram Bot] Warning: TELEGRAM_BOT_TOKEN is not configured in .env. Bot integration is inactive.\x1b[0m');
} else {
  try {
    bot = new TelegramBot(token, { polling: true });
    console.log('\x1b[32m[Telegram Bot] Successfully initialized and running in cosmic mode...\x1b[0m');

    // In-memory sessions for onboarding and admin flows
    const sessions = {};

    // Helper: Show Admin Keyboard Menu
    const sendAdminMenu = (chatId) => {
      bot.sendMessage(chatId, '⚙️ **Admin Boshqaruv Menusi**:', {
        parse_mode: 'Markdown',
        reply_markup: {
          keyboard: [
            [ { text: '📊 Statistika' }, { text: '📣 Barchaga xabar' } ],
            [ { text: '📂 Kategoriya qo\'shish' }, { text: '🚪 Chiqish' } ]
          ],
          resize_keyboard: true
        }
      });
    };

    // 1. Handle Commands & Texts
    bot.on('message', async (msg) => {
      const chatId = msg.chat.id;
      const text = msg.text;

      // Handle shared contact (phone number) from WebApp requestContact or inline keyboard
      if (msg.contact) {
        const phone = msg.contact.phone_number;
        const name = `${msg.contact.first_name || ''} ${msg.contact.last_name || ''}`.trim();
        try {
          await BotUser.findOneAndUpdate(
            { chatId },
            { chatId, name, phone },
            { new: true, upsert: true }
          );
          bot.sendMessage(chatId, `✅ Telefon raqamingiz muvaffaqiyatli qabul qilindi. Web App sahifasiga qaytishingiz mumkin.`);
        } catch (err) {
          console.error('Save shared contact error:', err);
          bot.sendMessage(chatId, `❌ Raqamni saqlashda xatolik yuz berdi.`);
        }
        return;
      }

      // Ensure session exists
      if (!sessions[chatId]) {
        sessions[chatId] = {};
      }
      const session = sessions[chatId];

      // A. Awaiting Admin Login Password
      if (session.step === 'admin_login') {
        if (text === 'shodi.19') {
          session.isAdmin = true;
          session.step = 'admin_dashboard';
          sendAdminMenu(chatId);
        } else {
          session.step = null;
          bot.sendMessage(chatId, '❌ Noto\'g\'ri parol! /start yoki /admin yozib qayta urinib ko\'ring.');
        }
        return;
      }

      // B. Awaiting Rejection Reason (For New Service Approval Flow)
      if (session.step === 'awaiting_rejection_reason' && chatId === ADMIN_CHAT_ID) {
        const serviceId = session.rejectionServiceId;
        try {
          const service = await Service.findById(serviceId);
          if (service) {
            // Notify the provider if Telegram Chat ID is available
            if (service.telegramChatId) {
              const rejectAlert = `❌ **Afsuski, sizning usta profilingiz rad etildi.**\n\n` +
                `📋 **Soha:** ${service.category}\n` +
                `⚠️ **Sababi:** ${text}`;
              await bot.sendMessage(Number(service.telegramChatId), rejectAlert, { parse_mode: 'Markdown' });
            }
            
            // Set status to rejected in database
            service.status = 'rejected';
            await service.save();
          }

          bot.sendMessage(chatId, '✅ Rad etilganligi va uning sababi ustaga muvaffaqiyatli yuborildi.');
        } catch (err) {
          console.error('Rejection save error:', err);
          bot.sendMessage(chatId, 'Xatolik yuz berdi: ' + err.message);
        } finally {
          session.step = null;
          session.rejectionServiceId = null;
        }
        return;
      }

      // C. Awaiting Category Fields (Admin Category Creation)
      if (session.step === 'awaiting_cat_name' && session.isAdmin) {
        session.newCatName = text;
        session.step = 'awaiting_cat_slug';
        bot.sendMessage(chatId, '📂 Ushbu kategoriya uchun unikal **slug** kiriting (Masalan: `telefon-ustasi`):', { parse_mode: 'Markdown' });
        return;
      }

      if (session.step === 'awaiting_cat_slug' && session.isAdmin) {
        session.newCatSlug = text.toLowerCase().trim();
        session.step = 'awaiting_cat_icon';
        bot.sendMessage(chatId, '⚡ Ushbu kategoriya uchun **ikonka/emoji** kiriting (Masalan: ⚡):', { parse_mode: 'Markdown' });
        return;
      }

      if (session.step === 'awaiting_cat_icon' && session.isAdmin) {
        const icon = text;
        try {
          const newCat = new Category({
            name: session.newCatName,
            slug: session.newCatSlug,
            icon: icon
          });
          await newCat.save();
          bot.sendMessage(chatId, `✅ **Kategoriya muvaffaqiyatli qo'shildi!**\n\nNom: ${session.newCatName}\nSlug: ${session.newCatSlug}\nIkonka: ${icon}`, { parse_mode: 'Markdown' });
        } catch (err) {
          bot.sendMessage(chatId, '❌ Kategoriya saqlashda xatolik yuz berdi: ' + err.message);
        } finally {
          session.step = 'admin_dashboard';
          // Clean temporary variables
          delete session.newCatName;
          delete session.newCatSlug;
          sendAdminMenu(chatId);
        }
        return;
      }

      // D. Awaiting Broadcast Message (Admin Broadcasting)
      if (session.step === 'awaiting_broadcast' && session.isAdmin) {
        try {
          bot.sendMessage(chatId, '⏳ Xabar barcha foydalanuvchilarga yuborilmoqda, kuting...');
          const users = await BotUser.find();
          let success = 0;
          let failed = 0;

          for (const user of users) {
            try {
              await bot.sendMessage(user.chatId, text);
              success++;
            } catch (err) {
              failed++;
            }
          }

          bot.sendMessage(chatId, `📣 **Xabar yuborish yakunlandi!**\n\n✅ Muvaffaqiyatli: ${success}\n❌ Muammoli (bloklaganlar): ${failed}`, { parse_mode: 'Markdown' });
        } catch (err) {
          bot.sendMessage(chatId, 'Broadcastingda xatolik: ' + err.message);
        } finally {
          session.step = 'admin_dashboard';
          sendAdminMenu(chatId);
        }
        return;
      }

      // E. User Onboarding Flow
      if (session.step === 'awaiting_name') {
        session.name = text;
        session.step = 'awaiting_phone';

        bot.sendMessage(chatId, `Rahmat, **${session.name}**!\n\nEndi, iltimos, pastdagi **"📞 Telefon raqamni yuborish"** tugmasini bosish orqali telefon raqamingizni jo'nating:`, {
          parse_mode: 'Markdown',
          reply_markup: {
            keyboard: [
              [ { text: '📞 Telefon raqamni yuborish', request_contact: true } ]
            ],
            resize_keyboard: true,
            one_time_keyboard: true
          }
        });
        return;
      }

      if (session.step === 'awaiting_phone') {
        let phone = '';
        if (msg.contact && msg.contact.phone_number) {
          phone = msg.contact.phone_number;
        } else if (text) {
          phone = text;
        } else {
          bot.sendMessage(chatId, 'Iltimos, telefon raqamingizni yuborish uchun tugmani bosing yoki raqamni yozing:');
          return;
        }

        // Save user to BotUser database collection
        try {
          await BotUser.findOneAndUpdate(
            { chatId },
            { chatId, name: session.name, phone },
            { new: true, upsert: true }
          );
        } catch (err) {
          console.error('BotUser save error:', err);
        }

        const isHttps = webAppUrl.startsWith('https://');
        const webAppButton = isHttps 
          ? { text: '🚀 Platformani ochish', web_app: { url: webAppUrl } }
          : { text: '🚀 Platformani ochish (Brauzer)', url: webAppUrl };

        if (!isHttps) {
          console.log(`[Telegram Bot] Warning: WEB_APP_URL is not HTTPS. Using URL button.`);
        }

        bot.sendMessage(chatId, `Tabriklaymiz, **${session.name}**! Siz muvaffaqiyatli ro'yxatdan o'tdingiz.\n\nBarcha xizmatlar va ustalarni ko'rish uchun pastdagi tugmani bosing:`, {
          parse_mode: 'Markdown',
          reply_markup: {
            remove_keyboard: true,
            inline_keyboard: [ [webAppButton] ]
          }
        });

        // Reset user session
        delete sessions[chatId];
        return;
      }

      // F. Handle Primary Admin Menu Button commands
      if (session.isAdmin && session.step === 'admin_dashboard') {
        if (text === '📊 Statistika') {
          try {
            const botUsersCount = await BotUser.countDocuments();
            const approvedUstas = await Service.countDocuments({ status: 'approved' });
            const pendingUstas = await Service.countDocuments({ status: 'pending' });
            const catCount = await Category.countDocuments();

            const statMsg = `📊 **Platforma Statistikasi:**\n\n` +
              `👥 **Bot foydalanuvchilari:** ${botUsersCount} ta\n` +
              `✅ **Tasdiqlangan ustalar:** ${approvedUstas} ta\n` +
              `⏳ **Kutilayotgan ustalar:** ${pendingUstas} ta\n` +
              `📂 **Mavjud kategoriyalar:** ${catCount} ta`;

            bot.sendMessage(chatId, statMsg, { parse_mode: 'Markdown' });
          } catch (err) {
            bot.sendMessage(chatId, 'Statistika hisoblashda xatolik: ' + err.message);
          }
          return;
        }

        if (text === '📣 Barchaga xabar') {
          session.step = 'awaiting_broadcast';
          bot.sendMessage(chatId, '📣 Barcha bot foydalanuvchilariga yuboriladigan xabar matnini kiriting:', {
            reply_markup: {
              keyboard: [ [ { text: '🚪 Bekor qilish' } ] ],
              resize_keyboard: true
            }
          });
          return;
        }

        if (text === '📂 Kategoriya qo\'shish') {
          session.step = 'awaiting_cat_name';
          bot.sendMessage(chatId, '📂 Yangi kategoriya nomini kiriting (Masalan: `Santexnik`):', { parse_mode: 'Markdown' });
          return;
        }

        if (text === '🚪 Chiqish') {
          delete sessions[chatId];
          bot.sendMessage(chatId, '🚪 Admin paneldan chiqildi.', {
            reply_markup: { remove_keyboard: true }
          });
          return;
        }
      }

      // G. Handle fallback Start Command
      if (text === '/start') {
        const isHttps = webAppUrl.startsWith('https://');
        const webAppButton = isHttps 
          ? { text: '🚀 Platformani ochish', web_app: { url: webAppUrl } }
          : { text: '🚀 Platformani ochish (Brauzer)', url: webAppUrl };

        bot.sendMessage(chatId, `Assalomu alaykum! **Yurtimiz** platformasiga xush kelibsiz.\n\nMahallangizdagi usta va xizmatlarni topish yoki o'z xizmatlaringizni qo'shish uchun pastdagi tugmani bosing:`, {
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [ [webAppButton] ]
          }
        });
        return;
      }

      // H. Handle Admin trigger Command
      if (text === '/admin') {
        sessions[chatId] = { step: 'admin_login' };
        bot.sendMessage(chatId, '🔒 **Admin boshqaruv tizimi**.\n\nIltimos, parolni kiriting:', {
          parse_mode: 'Markdown',
          reply_markup: { remove_keyboard: true }
        });
        return;
      }
    });

    // 3. Handle Callback Queries (For Usta Approval Flow)
    bot.on('callback_query', async (query) => {
      const chatId = query.message.chat.id;
      const messageId = query.message.message_id;
      const data = query.data;

      if (!sessions[chatId]) {
        sessions[chatId] = {};
      }
      const session = sessions[chatId];

      // A. Approve Service
      if (data.startsWith('approve_')) {
        const serviceId = data.replace('approve_', '');
        try {
          const service = await Service.findById(serviceId);
          if (!service) {
            bot.answerCallbackQuery(query.id, { text: 'Usta topilmadi!', show_alert: true });
            return;
          }

          service.status = 'approved';
          await service.save();

          // Notify the Usta via Bot if chatId exists
          if (service.telegramChatId) {
            const approveAlert = `✅ **Ajoyib yangilik!**\n\nSizning **${service.name}** nomi ostidagi usta profilingiz admin tomonidan tasdiqlandi va **Yurtimiz** platformasida faollashtirildi! 🎉`;
            await bot.sendMessage(Number(service.telegramChatId), approveAlert, { parse_mode: 'Markdown' });
          }

          // Edit admin message
          bot.editMessageText(`✅ **Tasdiqlandi!** Usta platformada faol.\n\n👤 **Ism:** ${service.name}\n📞 **Tel:** ${service.phone}`, {
            chat_id: chatId,
            message_id: messageId
          });

          bot.answerCallbackQuery(query.id, { text: 'Usta muvaffaqiyatli tasdiqlandi!' });
        } catch (err) {
          bot.answerCallbackQuery(query.id, { text: 'Xatolik: ' + err.message, show_alert: true });
        }
      }

      // B. Reject Service
      else if (data.startsWith('reject_')) {
        const serviceId = data.replace('reject_', '');
        session.step = 'awaiting_rejection_reason';
        session.rejectionServiceId = serviceId;

        bot.editMessageText(`❌ **Rad etish tanlandi.**\n\nUshbu ustaga yuboriladigan **rad etish sababini** yozib yuboring (Masalan: Rasm yuklanmagan yoki telefon xato):`, {
          chat_id: chatId,
          message_id: messageId
        });

        bot.answerCallbackQuery(query.id, { text: 'Rad etish sababini yozing' });
      }
    });

  } catch (error) {
    console.error('[Telegram Bot] Failed to initialize bot:', error.message);
  }
}

// Exportable function to notify Admin Chat ID 6620142322 when a user submits a service
export const notifyAdminNewService = async (service) => {
  if (!bot) {
    console.log('[Telegram Bot] Warning: Cannot notify admin, bot is not running.');
    return;
  }

  const welcomeMessage = `🔔 **Yangi usta e'loni qo'shildi!**\n\n` +
    `👤 **Ismi:** ${service.name}\n` +
    `📞 **Telefon:** ${service.phone}\n` +
    `✈️ **Telegram:** ${service.telegram}\n` +
    `📍 **Hudud:** ${service.region}\n` +
    `💼 **Ish tajribasi:** ${service.experience} yil\n` +
    `📂 **Kategoriya:** ${service.category}\n` +
    `📝 **Tavsif:** ${service.description || 'Kiritilmagan'}\n\n` +
    `Ushbu usta profilini tasdiqlaysizmi?`;

  const options = {
    parse_mode: 'Markdown',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '✅ Tasdiqlash', callback_data: `approve_${service._id}` },
          { text: '❌ Rad etish', callback_data: `reject_${service._id}` }
        ]
      ]
    }
  };

  try {
    await bot.sendMessage(ADMIN_CHAT_ID, welcomeMessage, options);
    console.log(`[Telegram Bot] Service notification dispatched to admin ${ADMIN_CHAT_ID}`);
  } catch (error) {
    console.error('Failed to notify admin of new service:', error.message);
  }
};
