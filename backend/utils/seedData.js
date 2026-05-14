/**
 * Seed Script - populates demo data
 * Run: node utils/seedData.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Animal = require('../models/Animal');
const { Production, Disease, Medicine, FoodLog } = require('../models/Records');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/farm_management';

const seedData = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Animal.deleteMany({}),
      Production.deleteMany({}),
      Disease.deleteMany({}),
      Medicine.deleteMany({}),
      FoodLog.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create admin user
    const admin = await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@farm.com',
      contact: '9999999999',
      address: 'Farm HQ, Punjab, India',
      password: 'admin123',
      role: 'admin'
    });

    // Create farmer user
    const farmer = await User.create({
      firstName: 'Ranjit',
      lastName: 'Singh',
      email: 'farmer@farm.com',
      contact: '9876543210',
      address: 'Village Kharar, Mohali, Punjab',
      password: 'farmer123',
      role: 'farmer'
    });

    console.log('Users created');

    // Create animals
    const animals = await Animal.insertMany([
      { owner: farmer._id, name: 'Ganga', type: 'cow',     breed: 'Gir',        age: 36, gender: 'female', weight: 380, status: 'healthy' },
      { owner: farmer._id, name: 'Kali',  type: 'buffalo', breed: 'Murrah',     age: 48, gender: 'female', weight: 450, status: 'healthy' },
      { owner: farmer._id, name: 'Chotu', type: 'goat',    breed: 'Sirohi',     age: 18, gender: 'male',   weight: 30,  status: 'healthy' },
      { owner: farmer._id, name: 'Flock A', type: 'chicken', breed: 'Leghorn',  age: 12, gender: 'female', weight: 2,   status: 'healthy' },
      { owner: admin._id,  name: 'Lakshmi', type: 'cow',   breed: 'Holstein',   age: 42, gender: 'female', weight: 420, status: 'under_treatment' }
    ]);

    console.log('Animals created');

    // Generate 30 days of production data for cow
    const cow = animals[0];
    const productionData = [];
    for (let i = 30; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      // Simulate declining production (disease developing)
      const base = i > 15 ? 12 : i > 7 ? 9 : 6;
      const qty  = base + (Math.random() * 2 - 1);
      productionData.push({
        animal: cow._id, owner: farmer._id, date,
        productType: 'milk', quantity: Math.max(3, +qty.toFixed(1)),
        unit: 'liters',
        quality: i > 15 ? 'excellent' : i > 7 ? 'good' : 'average'
      });
    }
    await Production.insertMany(productionData);

    // Chicken egg production
    const chicken = animals[3];
    const eggData = [];
    for (let i = 20; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      eggData.push({
        animal: chicken._id, owner: farmer._id, date,
        productType: 'eggs', quantity: Math.floor(18 + Math.random() * 5),
        unit: 'count', quality: 'good'
      });
    }
    await Production.insertMany(eggData);

    // Disease records for cow
    await Disease.insertMany([
      {
        animal: cow._id, owner: farmer._id,
        date: new Date(Date.now() - 10 * 86400000),
        diseaseName: 'Suspected Mastitis', severity: 'moderate',
        symptoms: ['Swollen udder', 'Reduced milk'],
        resolved: false
      },
      {
        animal: cow._id, owner: farmer._id,
        date: new Date(Date.now() - 20 * 86400000),
        diseaseName: 'Mild fever', severity: 'mild',
        symptoms: ['High temperature', 'Low appetite'],
        resolved: true, resolvedDate: new Date(Date.now() - 17 * 86400000)
      }
    ]);

    // Medicine records
    await Medicine.insertMany([
      {
        animal: cow._id, owner: farmer._id,
        date: new Date(Date.now() - 10 * 86400000),
        medicineName: 'Amoxicillin', dosage: '10mg/kg', frequency: 'twice_daily',
        duration: '5 days', forDisease: 'Mastitis'
      },
      {
        animal: cow._id, owner: farmer._id,
        date: new Date(Date.now() - 8 * 86400000),
        medicineName: 'Anti-inflammatory', dosage: '0.5mg/kg', frequency: 'once',
        duration: '3 days', forDisease: 'Mastitis'
      },
      {
        animal: cow._id, owner: farmer._id,
        date: new Date(Date.now() - 20 * 86400000),
        medicineName: 'Paracetamol', dosage: '15mg/kg', frequency: 'twice_daily',
        duration: '3 days', forDisease: 'Fever'
      }
    ]);

    // Food logs
    const foodData = [];
    for (let i = 15; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      foodData.push({
        animal: cow._id, owner: farmer._id, date,
        foodType: 'Mixed fodder + concentrate',
        foodQuantity: i > 10 ? 15 : i > 5 ? 12 : 9,
        foodUnit: 'kg',
        waterQuantity: i > 10 ? 60 : 40,
        appetite: i > 10 ? 'good' : i > 5 ? 'poor' : 'poor'
      });
    }
    await FoodLog.insertMany(foodData);

    console.log('Records created');
    console.log('\n✅ Seed data created successfully!');
    console.log('\n📋 Login credentials:');
    console.log('   Admin:  admin@farm.com  / admin123');
    console.log('   Farmer: farmer@farm.com / farmer123');

    mongoose.disconnect();
  } catch (error) {
    console.error('Seed error:', error);
    mongoose.disconnect();
    process.exit(1);
  }
};

seedData();
