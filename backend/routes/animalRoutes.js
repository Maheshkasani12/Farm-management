const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/animalController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/',       ctrl.getAnimals);
router.post('/',      ctrl.createAnimal);
router.get('/:id',    ctrl.getAnimal);
router.put('/:id',    ctrl.updateAnimal);
router.delete('/:id', ctrl.deleteAnimal);

module.exports = router;
