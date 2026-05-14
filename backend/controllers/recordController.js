const Animal = require('../models/Animal');
const { Production, Disease, Medicine, FoodLog } = require('../models/Records');

// Helper: verify animal ownership
const verifyOwnership = async (animalId, userId, role) => {
  const animal = await Animal.findById(animalId);
  if (!animal || !animal.isActive) return { error: 'Animal not found', status: 404 };
  if (role !== 'admin' && animal.owner.toString() !== userId.toString()) {
    return { error: 'Not authorized', status: 403 };
  }
  return { animal };
};

// ─── PRODUCTION RECORDS ───────────────────────────────────────────────────────
exports.addProduction = async (req, res) => {
  try {
    const { error, status } = await verifyOwnership(req.params.animalId, req.user._id, req.user.role);
    if (error) return res.status(status).json({ success: false, message: error });

    const record = await Production.create({
      ...req.body,
      animal: req.params.animalId,
      owner: req.user._id
    });
    res.status(201).json({ success: true, message: 'Production log added!', record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add production log.' });
  }
};

exports.getProduction = async (req, res) => {
  try {
    const { animalId } = req.params;
    const { startDate, endDate } = req.query;

    const filter = { animal: animalId };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const records = await Production.find(filter).sort({ date: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch production logs.' });
  }
};

// ─── DISEASE RECORDS ──────────────────────────────────────────────────────────
exports.addDisease = async (req, res) => {
  try {
    const { error, status } = await verifyOwnership(req.params.animalId, req.user._id, req.user.role);
    if (error) return res.status(status).json({ success: false, message: error });

    const record = await Disease.create({
      ...req.body,
      animal: req.params.animalId,
      owner: req.user._id
    });
    res.status(201).json({ success: true, message: 'Disease record added!', record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add disease record.' });
  }
};

exports.getDisease = async (req, res) => {
  try {
    const filter = { animal: req.params.animalId };
    const records = await Disease.find(filter).sort({ date: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch disease records.' });
  }
};

// ─── MEDICINE RECORDS ─────────────────────────────────────────────────────────
exports.addMedicine = async (req, res) => {
  try {
    const { error, status } = await verifyOwnership(req.params.animalId, req.user._id, req.user.role);
    if (error) return res.status(status).json({ success: false, message: error });

    const record = await Medicine.create({
      ...req.body,
      animal: req.params.animalId,
      owner: req.user._id
    });
    res.status(201).json({ success: true, message: 'Medicine record added!', record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add medicine record.' });
  }
};

exports.getMedicine = async (req, res) => {
  try {
    const filter = { animal: req.params.animalId };
    const records = await Medicine.find(filter).sort({ date: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch medicine records.' });
  }
};

// ─── FOOD LOGS ────────────────────────────────────────────────────────────────
exports.addFoodLog = async (req, res) => {
  try {
    const { error, status } = await verifyOwnership(req.params.animalId, req.user._id, req.user.role);
    if (error) return res.status(status).json({ success: false, message: error });

    const record = await FoodLog.create({
      ...req.body,
      animal: req.params.animalId,
      owner: req.user._id
    });
    res.status(201).json({ success: true, message: 'Food log added!', record });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to add food log.' });
  }
};

exports.getFoodLog = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { animal: req.params.animalId };
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const records = await FoodLog.find(filter).sort({ date: -1 });
    res.json({ success: true, count: records.length, records });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch food logs.' });
  }
};

// ─── ALL RECORDS for an animal (dashboard) ────────────────────────────────────
exports.getAllRecords = async (req, res) => {
  try {
    const { animalId } = req.params;
    const { startDate, endDate } = req.query;

    const dateFilter = {};
    if (startDate || endDate) {
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate)   dateFilter.$lte = new Date(endDate);
    }

    const baseFilter = { animal: animalId };
    if (Object.keys(dateFilter).length) baseFilter.date = dateFilter;

    const [production, diseases, medicines, foodLogs] = await Promise.all([
      Production.find(baseFilter).sort({ date: -1 }).limit(50),
      Disease.find(baseFilter).sort({ date: -1 }).limit(50),
      Medicine.find(baseFilter).sort({ date: -1 }).limit(50),
      FoodLog.find(baseFilter).sort({ date: -1 }).limit(50)
    ]);

    res.json({ success: true, production, diseases, medicines, foodLogs });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch records.' });
  }
};
