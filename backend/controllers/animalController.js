const Animal = require('../models/Animal');

// ─── GET /api/animals ─────────────────────────────────────────────────────────
exports.getAnimals = async (req, res) => {
  try {
    const filter = { isActive: true };

    // Farmers only see their animals; admins see all
    if (req.user.role !== 'admin') {
      filter.owner = req.user._id;
    }

    // Optional type filter
    if (req.query.type) filter.type = req.query.type;

    const animals = await Animal.find(filter)
      .populate('owner', 'firstName lastName email')
      .sort({ createdAt: -1 });

    // Group by type for dashboard
    const summary = {
      cow:     animals.filter(a => a.type === 'cow').length,
      buffalo: animals.filter(a => a.type === 'buffalo').length,
      goat:    animals.filter(a => a.type === 'goat').length,
      chicken: animals.filter(a => a.type === 'chicken').length,
      total:   animals.length
    };

    res.json({ success: true, count: animals.length, summary, animals });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch animals.' });
  }
};

// ─── GET /api/animals/:id ─────────────────────────────────────────────────────
exports.getAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id).populate('owner', 'firstName lastName email');

    if (!animal || !animal.isActive) {
      return res.status(404).json({ success: false, message: 'Animal not found.' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && animal.owner._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    res.json({ success: true, animal });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch animal.' });
  }
};

// ─── POST /api/animals ────────────────────────────────────────────────────────
exports.createAnimal = async (req, res) => {
  try {
    const { tagNumber } = req.body;

    if (tagNumber) {
      const existing = await Animal.findOne({ tagNumber: tagNumber, isActive: true });
      if (existing) {
        return res.status(400).json({ success: false, message: 'tag number already exists' });
      }
    }

    const animal = await Animal.create({ ...req.body, owner: req.user._id });
    res.status(201).json({ success: true, message: 'Animal added successfully!', animal });
  } catch (error) {
    // Mongo duplicate key (unique index) safety-net
    if (error && error.code === 11000) {
      return res.status(400).json({ success: false, message: 'tag number already exists' });
    }

    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Failed to create animal.' });
  }
};

// ─── PUT /api/animals/:id ─────────────────────────────────────────────────────
exports.updateAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal || !animal.isActive) {
      return res.status(404).json({ success: false, message: 'Animal not found.' });
    }

    if (req.user.role !== 'admin' && animal.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    const updated = await Animal.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true
    });

    res.json({ success: true, message: 'Animal updated!', animal: updated });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update animal.' });
  }
};

// ─── DELETE /api/animals/:id ──────────────────────────────────────────────────
exports.deleteAnimal = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.id);
    if (!animal) {
      return res.status(404).json({ success: false, message: 'Animal not found.' });
    }

    if (req.user.role !== 'admin' && animal.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Soft delete
    animal.isActive = false;
    await animal.save();

    res.json({ success: true, message: 'Animal removed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete animal.' });
  }
};
