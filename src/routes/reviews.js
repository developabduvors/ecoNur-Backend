const express = require('express');
const repository = require('../data/reviewsRepository');
const { isValidToken, notifyAdmin } = require('../services/reviewModeration');

const router = express.Router();
const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const STATUS_LABELS = { pending: 'Kutilmoqda', approved: 'Saytda ko‘rinadi', rejected: 'Rad etilgan' };

// Express 4 does not catch rejected promises by itself
const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

function requireToken(req, res, next) {
  const { id } = req.params;
  if (!UUID_PATTERN.test(id) || !isValidToken(id, req.query.token)) {
    return res.status(403).send('Havola yaroqsiz');
  }
  next();
}

function renderModerationPage(review) {
  return `<!doctype html><html lang="uz"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Sharhni tekshirish</title>
<body style="font-family:sans-serif;max-width:480px;margin:32px auto;padding:0 16px">
<h1 style="font-size:20px">Holati: ${STATUS_LABELS[review.status]}</h1>
<p><b>${escapeHtml(review.author)}</b> · ${review.rating}/5 · ${escapeHtml(review.service)}</p>
<blockquote>${escapeHtml(review.text)}</blockquote>
<form method="post">
<button name="status" value="approved" style="padding:12px 20px">✅ Saytga chiqarish</button>
<button name="status" value="rejected" style="padding:12px 20px">❌ Rad etish</button>
</form></body></html>`;
}

router.get('/', handle(async (req, res) => {
  res.json({ success: true, data: await repository.listApproved() });
}));

router.post('/', handle(async (req, res) => {
  const { author, rating, text, service } = req.body || {};
  const score = Number(rating);

  if (!author || !String(author).trim()) {
    return res.status(400).json({ success: false, message: 'Ism kerak' });
  }
  if (!Number.isInteger(score) || score < 1 || score > 5) {
    return res.status(400).json({ success: false, message: 'Baho 1–5 oralig\'ida bo\'lishi kerak' });
  }
  if (!text || String(text).trim().length < 5) {
    return res.status(400).json({ success: false, message: 'Izoh juda qisqa' });
  }

  const review = await repository.createPending({
    author: String(author).trim().slice(0, 60),
    rating: score,
    text: String(text).trim().slice(0, 500),
    service: String(service || '').trim().slice(0, 60) || 'Umumiy',
  });

  // The review is already saved, so a Telegram outage must not fail the request
  await notifyAdmin(review).catch((err) => console.error('Review notification failed:', err.message));

  res.json({ success: true, message: 'Sharhingiz uchun rahmat!' });
}));

// GET only shows the review: link previews must not be able to approve it
router.get('/:id/moderate', requireToken, handle(async (req, res) => {
  const review = await repository.findById(req.params.id);
  if (!review) return res.status(404).send('Sharh topilmadi');
  res.send(renderModerationPage(review));
}));

router.post('/:id/moderate', requireToken, express.urlencoded({ extended: false }), handle(async (req, res) => {
  const { status } = req.body;
  if (status !== 'approved' && status !== 'rejected') return res.status(400).send('Noto‘g‘ri holat');
  const review = await repository.setStatus(req.params.id, status);
  if (!review) return res.status(404).send('Sharh topilmadi');
  res.send(renderModerationPage(review));
}));

module.exports = router;
