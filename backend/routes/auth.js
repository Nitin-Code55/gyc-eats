const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const router = express.Router();

// Dev mock for OTP
const MOCK_OTP = '1234';

router.post('/login', async (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'Phone is required' });
  
  // In a real app, integrate SMS provider here.
  console.log(`[MOCK SMS] Sending OTP ${MOCK_OTP} to ${phone}`);
  res.json({ message: 'OTP sent successfully (mocked to 1234)' });
});

router.post('/verify', async (req, res) => {
  const { phone, otp, name, role } = req.body; // allow setting role and name on initial login for dev

  if (otp !== MOCK_OTP) {
    return res.status(401).json({ error: 'Invalid OTP' });
  }

  let user = await User.findOne({ phone });
  if (!user) {
    user = new User({ 
      phone, 
      name: name || 'New User',
      role: role || 'customer'
    });
    await user.save();
  }

  const token = jwt.sign(
    { userId: user._id, role: user.role }, 
    process.env.JWT_SECRET || 'fallback_secret', 
    { expiresIn: '7d' }
  );

  res.json({ token, user });
});

module.exports = router;
