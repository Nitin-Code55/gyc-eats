const express = require('express');
const MenuItem = require('../models/MenuItem');
const Vendor = require('../models/Vendor');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');

// Public: Search menu items
router.get('/search/query', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) return res.json([]);
    const items = await MenuItem.find({ 
      name: { $regex: q, $options: 'i' }, 
      available: true 
    });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Public: Get menu by vendorId
router.get('/:vendorId', async (req, res) => {
  try {
    const menu = await MenuItem.find({ vendor: req.params.vendorId, available: true });
    res.json(menu);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor: Add menu item
router.post('/', authMiddleware, requireRole('vendor'), async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user.userId });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });
    
    const menuItem = new MenuItem({ ...req.body, vendor: vendor._id });
    await menuItem.save();
    
    vendor.menu.push(menuItem._id);
    await vendor.save();
    
    res.json(menuItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor: Update menu item (availability, price, etc.)
router.patch('/:id', authMiddleware, requireRole('vendor'), async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user.userId });
    const menuItem = await MenuItem.findOneAndUpdate(
      { _id: req.params.id, vendor: vendor._id },
      req.body,
      { new: true }
    );
    if (!menuItem) return res.status(404).json({ error: 'Menu item not found' });
    res.json(menuItem);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
