const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Vendor = require('./models/Vendor');
const MenuItem = require('./models/MenuItem');

const seedData = async () => {
  try {
    console.log('Seeding data...');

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

    const desiStreetUser = await User.create({ name: 'Desi Street Food', phone: '8527970143', role: 'vendor', address: 'LKM - Market - Shop No L.G-74' });
    const desiStreetVendor = await Vendor.create({
      owner: desiStreetUser._id,
      businessName: 'Desi Street Food Favorites',
      category: 'Street Food',
      description: 'TASTY • FRESH • DESI • BEST IN TOWN. Minimum order ₹200.',
      locationNote: 'LKM - Market - Shop No L.G-74'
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
      { vendor: vendor3._id, name: 'Chicken Puff', description: 'Flaky puff pastry with savory chicken filling', price: 45, isVeg: false },
      // The Featured Meal
      { vendor: vendor1._id, name: 'Spicy Paneer Tikka', description: 'Hot and fiery paneer tikka straight from the tandoor', price: 250, isVeg: true },
      // Desi Street Food Favorites
      { vendor: desiStreetVendor._id, name: 'Chowmein', description: 'Hot • Spicy • Delicious!', price: 50, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Chilli-Potato (Half)', description: 'Crispy • Spicy • Addictive!', price: 60, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Chilli-Potato (Full)', description: 'Crispy • Spicy • Addictive!', price: 100, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Burger', description: 'Juicy • Cheesy • Yummy!', price: 40, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Kulche-Chole', description: 'Desi • Tasty • Filling!', price: 60, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Fried-Rice-Desi (Half)', description: 'Desi Twist • Full of Flavour!', price: 60, isVeg: true },
      { vendor: desiStreetVendor._id, name: 'Fried-Rice-Desi (Full)', description: 'Desi Twist • Full of Flavour!', price: 100, isVeg: true }
    ];

    const createdItems = await MenuItem.insertMany(menuItems);

    // Update vendor menus
    vendor1.menu = createdItems.filter(i => i.vendor.equals(vendor1._id)).map(i => i._id);
    await vendor1.save();
    
    vendor2.menu = createdItems.filter(i => i.vendor.equals(vendor2._id)).map(i => i._id);
    await vendor2.save();

    vendor3.menu = createdItems.filter(i => i.vendor.equals(vendor3._id)).map(i => i._id);
    await vendor3.save();

    desiStreetVendor.menu = createdItems.filter(i => i.vendor.equals(desiStreetVendor._id)).map(i => i._id);
    await desiStreetVendor.save();

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
};

module.exports = seedData;
