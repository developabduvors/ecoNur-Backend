const crypto = require('crypto');

function sign(id) {
  const secret = process.env.REVIEW_MODERATION_SECRET;
  if (!secret) throw new Error('REVIEW_MODERATION_SECRET is not set');
  return crypto.createHmac('sha256', secret).update(id).digest('hex');
}

function isValidToken(id, token) {
  const expected = Buffer.from(sign(id));
  const actual = Buffer.from(String(token || ''));
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

async function notifyAdmin(review) {
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, PUBLIC_API_URL } = process.env;
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID || !PUBLIC_API_URL) {
    throw new Error('TELEGRAM_* / PUBLIC_API_URL is not set');
  }
  const url = `${PUBLIC_API_URL.replace(/\/$/, '')}/api/reviews/${review.id}/moderate?token=${sign(review.id)}`;
  // Plain text: customer input with "_" or "*" makes Telegram reject Markdown
  const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: [
        '⭐ Yangi sharh — tasdiq kutmoqda',
        '',
        `👤 ${review.author}`,
        `🧹 ${review.service}`,
        `⭐ Baho: ${review.rating}/5`,
        `💬 ${review.text}`,
      ].join('\n'),
      reply_markup: { inline_keyboard: [[{ text: 'Ko‘rib chiqish', url }]] },
    }),
  });
  if (!res.ok) throw new Error(`Telegram ${res.status}: ${await res.text()}`);
}

module.exports = { isValidToken, notifyAdmin };
