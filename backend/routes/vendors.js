const express = require('express');
const Vendor = require('../models/Vendor');
const MenuItem = require('../models/MenuItem');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');

// Public: Get all vendors
router.get('/', async (req, res) => {
  try {
    const vendors = await Vendor.find();
    res.json(vendors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Get vendor by id
router.get('/:id', async (req, res) => {
  try {
    const vendor = await Vendor.findById(req.params.id);
    if (!vendor) return res.status(404).json({ error: 'Vendor not found' });
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor: Update vendor status
router.patch('/status', authMiddleware, requireRole('vendor'), async (req, res) => {
  try {
    const { isOpen } = req.body;
    const vendor = await Vendor.findOne({ owner: req.user.userId });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found for this user' });
    
    vendor.isOpen = isOpen;
    await vendor.save();
    res.json(vendor);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
