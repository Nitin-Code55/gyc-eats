const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  businessName: { type: String, required: true },
  category: { type: String, enum: ['Tiffin', 'Home Meals', 'Snacks', 'Bakery', 'Street Food', 'Other'], required: true },
  description: { type: String },
  isOpen: { type: Boolean, default: true },
  locationNote: { type: String },
  menu: [{ type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }]
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
