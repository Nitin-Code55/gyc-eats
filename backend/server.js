require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH']
  }
});

app.use(cors());
app.use(express.json());

// Attach io to req for use in routes
app.use((req, res, next) => {
  req.io = io;
  next();
});

const { MongoMemoryServer } = require('mongodb-memory-server');
const seedData = require('./seed');

let mongoServer;
const connectDB = async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
    console.log(`MongoDB connected (Memory Server) at ${uri}`);
    await seedData();
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};
connectDB();

io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.on('joinVendor', (vendorId) => {
    socket.join(`vendor_${vendorId}`);
    console.log(`Socket joined vendor room: vendor_${vendorId}`);
  });

  socket.on('joinOrder', (orderId) => {
    socket.join(`order_${orderId}`);
    console.log(`Socket joined order room: order_${orderId}`);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/vendors', require('./routes/vendors'));
app.use('/api/menu', require('./routes/menu'));
app.use('/api/orders', require('./routes/orders'));

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
