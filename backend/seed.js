const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const MenuItem = require('./models/MenuItem');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gyc-eats');
    console.log('Connected to DB for seeding...');

    // Clear existing
    await User.deleteMany({});
    await Vendor.deleteMany({});
    await MenuItem.deleteMany({});

    // 1. Admin
    const admin = await User.create({ name: 'Admin', phone: '9999999999', role: 'admin' });

    // 2. Vendors (Users + Vendor profiles)
    const vendorUser1 = await User.create({ name: 'Auntie Tiffin', phone: '1111111111', role: 'vendor', address: 'Tower A' });
    const vendor1 = await Vendor.create({
      owner: vendorUser1._id,
      businessName: 'Sharma Home Tiffin',
      category: 'Tiffin',
      description: 'Authentic home-cooked veg meals from Tower A.',
      locationNote: 'Tower A, Flat 101'
    });

    const vendorUser2 = await User.create({ name: 'Rahul Snacks', phone: '2222222222', role: 'vendor', address: 'Block C' });
    const vendor2 = await Vendor.create({
      owner: vendorUser2._id,
      businessName: 'GYC Evening Snacks',
      category: 'Snacks',
      description: 'Samosas, Pakoras, and hot Chai.',
      locationNote: 'Near Block C Gate'
    });

    const vendorUser3 = await User.create({ name: 'Bake Studio', phone: '3333333333', role: 'vendor', address: 'Tower F' });
    const vendor3 = await Vendor.create({
      owner: vendorUser3._id,
      businessName: 'Oven Fresh Bakes',
      category: 'Bakery',
      description: 'Fresh cakes, pastries, and bread baked daily.',
      locationNote: 'Tower F, Ground Floor'
    });

    // 3. Menu Items
    const menuItems = [
      // Vendor 1
      { vendor: vendor1._id, name: 'Deluxe Veg Thali', description: 'Paneer, Dal Makhani, 2 Roti, Rice, Sweet', price: 150, isVeg: true },
      { vendor: vendor1._id, name: 'Mini Thali', description: 'Dal, Dry Veg, 2 Roti, Rice', price: 90, isVeg: true },
      // Vendor 2
      { vendor: vendor2._id, name: 'Samosa (2 pcs)', description: 'Crispy potato samosas with chutney', price: 30, isVeg: true },
      { vendor: vendor2._id, name: 'Paneer Pakora (250g)', description: 'Hot and spicy paneer pakoras', price: 80, isVeg: true },
      // Vendor 3
      { vendor: vendor3._id, name: 'Chocolate Truffle Pastry', description: 'Rich chocolate truffle slice', price: 70, isVeg: true },
      { vendor: vendor3._id, name: 'Chicken Puff', description: 'Flaky puff pastry with savory chicken filling', price: 45, isVeg: false }
    ];

    const createdItems = await MenuItem.insertMany(menuItems);

    // Update vendor menus
    vendor1.menu = createdItems.filter(i => i.vendor.equals(vendor1._id)).map(i => i._id);
    await vendor1.save();
    
    vendor2.menu = createdItems.filter(i => i.vendor.equals(vendor2._id)).map(i => i._id);
    await vendor2.save();

    vendor3.menu = createdItems.filter(i => i.vendor.equals(vendor3._id)).map(i => i._id);
    await vendor3.save();

    console.log('Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
