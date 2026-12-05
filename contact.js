const router = require('express').Router();
const Contact = require('../models/Contact');

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    if (!name || !email || !message) return res.status(400).json({ message: 'Sab fields zaroori hain' });
    if (!emailRe.test(email)) return res.status(400).json({ message: 'Email sahi nahi hai' });
    await Contact.create({ name, email, message });
    res.status(201).json({ message: 'Message bhej diya gaya!' });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
