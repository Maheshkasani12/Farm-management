const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, changePassword, getAllUsers } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/profile',          getProfile);
router.put('/profile',          updateProfile);
router.put('/change-password',  changePassword);
router.get('/',                 authorize('admin'), getAllUsers);

module.exports = router;
