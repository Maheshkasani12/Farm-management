const Animal = require('../models/Animal');
const { Production, Disease, Medicine, FoodLog } = require('../models/Records');
const { analyze, getChatbotResponse, getPreventionTips } = require('../utils/aiEngine');

// ─── GET /api/ai/predict/:animalId ────────────────────────────────────────────
exports.predict = async (req, res) => {
  try {
    const animal = await Animal.findById(req.params.animalId);
    if (!animal || !animal.isActive) {
      return res.status(404).json({ success: false, message: 'Animal not found.' });
    }

    // Check ownership
    if (req.user.role !== 'admin' && animal.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // Fetch last 30 days of data
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dateFilter = { animal: animal._id, date: { $gte: thirtyDaysAgo } };

    const [production, diseases, medicines, foodLogs] = await Promise.all([
      Production.find(dateFilter).sort({ date: -1 }),
      Disease.find(dateFilter).sort({ date: -1 }),
      Medicine.find(dateFilter).sort({ date: -1 }),
      FoodLog.find(dateFilter).sort({ date: -1 })
    ]);

    // Run AI analysis
    const prediction = analyze({ animal, production, diseases, medicines, foodLogs });

    res.json({
      success: true,
      animal: {
        id: animal._id,
        name: animal.name,
        type: animal.type,
        breed: animal.breed,
        status: animal.status
      },
      prediction
    });
  } catch (error) {
    console.error('AI predict error:', error);
    res.status(500).json({ success: false, message: 'AI prediction failed.' });
  }
};

// ─── POST /api/ai/chat ────────────────────────────────────────────────────────
exports.chat = async (req, res) => {
  try {
    const { message } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    const response = getChatbotResponse(message);
    res.json({ success: true, response, timestamp: new Date() });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Chatbot error.' });
  }
};

// ─── GET /api/ai/prevention/:animalType ───────────────────────────────────────
exports.prevention = async (req, res) => {
  try {
    const { animalType } = req.params;
    const tips = getPreventionTips(animalType);
    res.json({ success: true, animalType, tips });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch prevention tips.' });
  }
};
