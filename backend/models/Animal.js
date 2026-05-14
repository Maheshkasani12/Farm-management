const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Animal name/tag is required'],
    trim: true
  },
  type: {
    type: String,
    required: [true, 'Animal type is required'],
    enum: ['cow', 'buffalo', 'goat', 'chicken'],
    lowercase: true
  },
  breed: {
    type: String,
    trim: true,
    default: 'Unknown'
  },
  age: {
    type: Number, // in months
    min: 0
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'unknown'],
    default: 'unknown'
  },
  weight: {
    type: Number, // in kg
    min: 0
  },
  color: {
    type: String,
    trim: true
  },
  tagNumber: {
    type: String,
    required: [true, 'tagNumber is required'],
    trim: true
  },
  status: {
    type: String,
    enum: ['healthy', 'sick', 'under_treatment', 'deceased'],
    default: 'healthy'
  },
  notes: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Index for faster queries
animalSchema.index({ owner: 1, type: 1 });
animalSchema.index({ owner: 1, status: 1 });

// Enforce global uniqueness for tagNumber across all animals
// (prevents duplicate tag numbers even from different farmers)
animalSchema.index({ tagNumber: 1 }, { unique: true });


module.exports = mongoose.model('Animal', animalSchema);
