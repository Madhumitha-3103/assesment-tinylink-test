const express = require('express');
const router = express.Router();
const { nanoid } = require('nanoid');
const validUrl = require('valid-url');
const Url = require('../models/Url');
const BASE = process.env.BASE_URL || 'http://localhost:3000';

router.get('/', async (req, res) => {
  res.render('index', { base: BASE, shortUrl: null, error: null });
});

router.post('/shorten', async (req, res) => {
  try {
    const long_url = (req.body.long_url || '').trim();
    if (!long_url || !validUrl.isWebUri(long_url)) {
      return res.render('index', { base: BASE, shortUrl: null, error: 'Please enter a valid URL (include http/https).' });
    }

    const existing = await Url.findByLongUrl(long_url);
    if (existing) {
      return res.render('index', { base: BASE, shortUrl: `${BASE}/${existing.code}`, error: null });
    }

    let code;
    let tries = 0;
    do {
      code = nanoid(7); 
      const found = await Url.findByCode(code);
      if (!found) break;
      tries++;
    } while (tries < 5);

    if (tries >= 5) code = `${Date.now().toString(36)}${Math.random().toString(36).slice(2,6)}`;

    await Url.create({ code, long_url });
    res.render('index', { base: BASE, shortUrl: `${BASE}/${code}`, error: null });
  } catch (err) {
    console.error(err);
    res.render('index', { base: BASE, shortUrl: null, error: 'Server error. Try again.' });
  }
});

router.get('/:code', async (req, res, next) => {
  try {
    const code = req.params.code;
    const row = await Url.findByCode(code);
    if (!row) return next(); 

    await Url.incrementClicks(row.id);

    return res.redirect(row.long_url);
  } catch (err) {
    console.error(err);
    return res.status(500).send('Server error.');
  }
});

router.get('/dashboard/list', async (req, res) => {
  const rows = await Url.listAll(200);
  res.render('list', { base: BASE, rows });
});

module.exports = router;
