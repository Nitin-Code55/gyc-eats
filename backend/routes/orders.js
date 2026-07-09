const express = require('express');
const Order = require('../models/Order');
const Vendor = require('../models/Vendor');
const router = express.Router();
const { authMiddleware, requireRole } = require('../middleware/auth');

// Customer: Place an order
router.post('/', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const { vendorId, items, total, deliveryNotes } = req.body;
    
    const order = new Order({
      customer: req.user.userId,
      vendor: vendorId,
      items,
      total,
      deliveryNotes
    });
    
    await order.save();
    
    // Notify vendor
    req.io.to(`vendor_${vendorId}`).emit('newOrder', order);
    
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Customer: Get my orders
router.get('/customer', authMiddleware, requireRole('customer'), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user.userId })
      .populate('vendor', 'businessName')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor: Get vendor orders
router.get('/vendor', authMiddleware, requireRole('vendor'), async (req, res) => {
  try {
    const vendor = await Vendor.findOne({ owner: req.user.userId });
    if (!vendor) return res.status(404).json({ error: 'Vendor profile not found' });
    
    const orders = await Order.find({ vendor: vendor._id })
      .populate('customer', 'name phone address')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Vendor: Update order status
router.patch('/:id/status', authMiddleware, requireRole('vendor'), async (req, res) => {
  try {
    const { status } = req.body;
    const vendor = await Vendor.findOne({ owner: req.user.userId });
    
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, vendor: vendor._id },
      { status },
      { new: true }
    );
    
    if (!order) return res.status(404).json({ error: 'Order not found' });
    
    // Notify customer
    req.io.to(`order_${order._id}`).emit('orderStatusChanged', order);
    
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Get all orders
router.get('/all', authMiddleware, requireRole('admin'), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate('vendor', 'businessName')
      .populate('customer', 'name')
      .sort('-createdAt');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
