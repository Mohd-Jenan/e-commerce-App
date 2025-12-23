require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('../models/Product');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('MongoDB Connection Error:', error);
    process.exit(1);
  }
};

const sampleProducts = [
  {
    name: 'Laptop',
    price: 50000,
    stock: 10,
    description: 'High performance laptop'
  },
  {
    name: 'Mouse',
    price: 500,
    stock: 50,
    description: 'Wireless mouse'
  },
  {
    name: 'Keyboard',
    price: 1500,
    stock: 30,
    description: 'Mechanical keyboard'
  },
  {
    name: 'Monitor',
    price: 15000,
    stock: 20,
    description: 'LED Monitor 24 inch'
  },
  {
    name: 'Headphones',
    price: 2000,
    stock: 40,
    description: 'Noise cancelling headphones'
  }
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    console.log('Cleared existing products');

    const products = await Product.insertMany(sampleProducts);
    console.log('Sample products inserted:', products.length);

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();