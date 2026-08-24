const express = require('express');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// این مسیر متن خلاصه‌ی رزرو رو از صفحه می‌گیره و با بات تلگرام برات می‌فرسته
app.post('/api/send', async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text) {
      return res.status(400).json({ ok: false, error: 'متنی برای ارسال وجود نداره' });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      return res.status(500).json({
        ok: false,
        error: 'سرور هنوز تنظیم نشده — TELEGRAM_BOT_TOKEN و TELEGRAM_CHAT_ID رو ست کن (توضیحات README.md)'
      });
    }

    const tgRes = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text })
    });
    const data = await tgRes.json();

    if (!data.ok) {
      return res.status(502).json({ ok: false, error: data.description || 'ارسال به تلگرام ناموفق بود' });
    }

    return res.json({ ok: true });
  } catch (err) {
    return res.status(500).json({ ok: false, error: String(err) });
  }
});

const port = process.env.PORT || 3000;

// وقتی مستقیم با node server.js اجرا بشه (مثلاً روی Render) سرور رو بالا میاره.
// روی Vercel این فایل به‌عنوان یه serverless function اجرا می‌شه و این خط نادیده گرفته می‌شه.
if (require.main === module) {
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

module.exports = app;
