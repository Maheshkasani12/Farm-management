const express = require('express');
const router = express.Router({ mergeParams: true });
const ctrl = require('../controllers/recordController');
const { protect } = require('../middleware/auth');

router.use(protect);

// All records for an animal
router.get('/animals/:animalId/all',        ctrl.getAllRecords);

// Production
router.get('/animals/:animalId/production', ctrl.getProduction);
router.post('/animals/:animalId/production',ctrl.addProduction);

// Disease
router.get('/animals/:animalId/disease',    ctrl.getDisease);
router.post('/animals/:animalId/disease',   ctrl.addDisease);

// Medicine
router.get('/animals/:animalId/medicine',   ctrl.getMedicine);
router.post('/animals/:animalId/medicine',  ctrl.addMedicine);

// Food Log
router.get('/animals/:animalId/food',       ctrl.getFoodLog);
router.post('/animals/:animalId/food',      ctrl.addFoodLog);

module.exports = router;
