const express = require('express');
const repository = require('../data/reviewsRepository');

const router = express.Router();
// Express 4 does not catch rejected promises by itself
const handle = (fn) => (req, res, next) => fn(req, res, next).catch(next);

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

  await repository.createApproved({
    author: String(author).trim().slice(0, 60),
    rating: score,
    text: String(text).trim().slice(0, 500),
    service: String(service || '').trim().slice(0, 60) || 'Umumiy',
  });

  res.json({ success: true, message: 'Sharhingiz uchun rahmat!' });
}));

module.exports = router;
