const mongoose = require('mongoose');

// ─── Production Record (Milk / Eggs) ─────────────────────────────────────────
const productionSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  productType: {
    type: String,
    enum: ['milk', 'eggs'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    enum: ['liters', 'count'],
    required: true
  },
  quality: {
    type: String,
    enum: ['excellent', 'good', 'average', 'poor'],
    default: 'good'
  },
  notes: String
}, { timestamps: true });

// ─── Disease Record ───────────────────────────────────────────────────────────
const diseaseSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  diseaseName: {
    type: String,
    required: true,
    trim: true
  },
  symptoms: [String],
  severity: {
    type: String,
    enum: ['mild', 'moderate', 'severe'],
    default: 'mild'
  },
  diagnosedBy: {
    type: String,
    default: 'Self-diagnosed'
  },
  resolved: {
    type: Boolean,
    default: false
  },
  resolvedDate: Date,
  notes: String
}, { timestamps: true });

// ─── Medicine Record ──────────────────────────────────────────────────────────
const medicineSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  medicineName: {
    type: String,
    required: true,
    trim: true
  },
  dosage: {
    type: String,
    required: true
  },
  frequency: {
    type: String,
    enum: ['once', 'twice_daily', 'thrice_daily', 'weekly', 'monthly', 'as_needed'],
    default: 'once'
  },
  duration: String, // e.g., "5 days"
  administeredBy: {
    type: String,
    default: 'Farmer'
  },
  forDisease: String,
  notes: String
}, { timestamps: true });

// ─── Food & Water Log ─────────────────────────────────────────────────────────
const foodLogSchema = new mongoose.Schema({
  animal: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Animal',
    required: true
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  foodType: {
    type: String,
    required: true,
    trim: true
  },
  foodQuantity: {
    type: Number,
    min: 0,
    default: 0
  },
  foodUnit: {
    type: String,
    enum: ['kg', 'grams', 'liters'],
    default: 'kg'
  },
  waterQuantity: {
    type: Number,
    min: 0,
    default: 0
  },
  waterUnit: {
    type: String,
    default: 'liters'
  },
  appetite: {
    type: String,
    enum: ['excellent', 'good', 'poor', 'refused'],
    default: 'good'
  },
  notes: String
}, { timestamps: true });

// Add indexes
productionSchema.index({ animal: 1, date: -1 });
diseaseSchema.index({ animal: 1, date: -1 });
medicineSchema.index({ animal: 1, date: -1 });
foodLogSchema.index({ animal: 1, date: -1 });

module.exports = {
  Production: mongoose.model('Production', productionSchema),
  Disease:    mongoose.model('Disease',    diseaseSchema),
  Medicine:   mongoose.model('Medicine',   medicineSchema),
  FoodLog:    mongoose.model('FoodLog',    foodLogSchema)
};
