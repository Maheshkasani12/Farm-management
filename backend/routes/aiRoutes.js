const express = require('express');
const router = express.Router();
const { predict, chat, prevention } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/predict/:animalId',        predict);
router.post('/chat',                    chat);
router.get('/prevention/:animalType',   prevention);

module.exports = router;
